/* Section 10: deterministic teaching models, shared by browser experiments and Node tests. */
const S10Models = (() => {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  const whole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  const outcome = (state, ok, line, message) => ({ state, ok, line, message });
  const reject = (state, message) => outcome(state, false, 'No assignment executed', message);
  function numbers(value, max = 8) {
    const parts = Array.isArray(value) ? value : String(value).split(',').map(part => part.trim());
    if (!parts.length || parts.length > max || parts.some(part => part === '' || !Number.isFinite(Number(part)) || Math.abs(Number(part)) > 999)) throw new RangeError(`Enter 1–${max} numbers from −999 to 999, separated by commas.`);
    return parts.map(Number);
  }
  function frames(initial) {
    const list = [];
    let current = clone(initial);
    return {
      add(patch, line, why, predict) {
        current = { ...current, ...clone(patch), line, why, predict };
        list.push(clone(current));
      },
      list
    };
  }
  function createHistory(state) { return { past: [], present: clone(state), future: [] }; }
  function recordHistory(history, state) { return { past: [...history.past, clone(history.present)], present: clone(state), future: [] }; }
  function moveHistory(history, direction) {
    if (direction === 'back') return history.past.length ? { past: history.past.slice(0, -1), present: clone(history.past.at(-1)), future: [clone(history.present), ...history.future] } : history;
    if (direction === 'next') return history.future.length ? { past: [...history.past, clone(history.present)], present: clone(history.future[0]), future: history.future.slice(1) } : history;
    throw new RangeError('Unknown history direction.');
  }
  function createRecord() { return { Name: 'Asha', Seats: 2, Paid: false, Category: 'S', Price: 7.5 }; }
  const fieldTypes = { Name: 'STRING', Seats: 'INTEGER', Paid: 'BOOLEAN', Category: 'CHAR', Price: 'REAL' };
  function assignField(state, field, raw) {
    if (!(field in fieldTypes)) return reject(state, 'Choose a field declared in BookingRecord.');
    let value = String(raw);
    if (/[\u0000-\u001f\u007f]/u.test(value)) return reject(state, 'Use printable characters so the assignment stays on one line.');
    if (field === 'Name' && (!value.trim() || value.length > 24)) return reject(state, 'Use 1–24 characters for Name in this display.');
    if (field === 'Name' && value.includes('"')) return reject(state, 'Use a name without double quotes in this literal display.');
    if (field === 'Category' && [...value].length !== 1) return reject(state, 'CHAR holds exactly one character; the field has not changed.');
    if (field === 'Category' && value === "'") return reject(state, 'Use a character other than a single quote in this literal display.');
    if (field === 'Paid') {
      if (!['TRUE', 'FALSE'].includes(value.toUpperCase())) return reject(state, 'BOOLEAN accepts TRUE or FALSE.');
      value = value.toUpperCase() === 'TRUE';
    }
    if (field === 'Seats' || field === 'Price') {
      if (value.trim() === '' || !Number.isFinite(Number(value)) || Math.abs(Number(value)) > 999 || (field === 'Seats' && !Number.isInteger(Number(value)))) return reject(state, `${fieldTypes[field]} needs ${field === 'Seats' ? 'a whole' : 'a finite'} number from −999 to 999 in this model.`);
      value = Number(value);
    }
    const literal = typeof value === 'string' ? field === 'Category' ? `'${value}'` : `"${value}"` : field === 'Price' && Number.isInteger(value) ? value.toFixed(1) : String(value).toUpperCase();
    return outcome({ ...state, [field]: value }, true, `Booking.${field} ← ${literal}`, `Only the ${field} field changes. The record still groups fields with their declared data types.`);
  }
  function createArray(values = [8, 3, 5, 3, 1], lower = 1) {
    const data = numbers(values);
    if (!whole(lower, 0, 1)) throw new RangeError('Choose lower bound 0 or 1.');
    return { values: data, lower, upper: lower + data.length - 1, focus: [], output: null };
  }
  function arrayAction(state, action, index, value) {
    if (!whole(index, state.lower, state.upper)) return reject(state, `Index ${index} is outside ${state.lower}…${state.upper}. No array element exists there.`);
    const next = clone(state), offset = index - state.lower;
    next.focus = [offset];
    if (action === 'read') { next.output = next.values[offset]; return outcome(next, true, `OUTPUT Values[${index}]`, `Index ${index} selects one position; the stored value is ${next.output}. Reading does not change it.`); }
    if (action !== 'write') throw new RangeError('Unknown array action.');
    if (!Number.isFinite(value) || Math.abs(value) > 999) return reject(state, 'Enter a number from −999 to 999.');
    const old = next.values[offset]; next.values[offset] = value;
    return outcome(next, true, `Values[${index}] ← ${value}`, `The value at index ${index} changes from ${old} to ${value}. The index stays ${index}; the other elements are unchanged.`);
  }
  function traversalTrace(values, operation = 'sum', direction = 'forward') {
    const data = numbers(values);
    if (!['sum', 'count', 'max'].includes(operation) || !['forward', 'reverse'].includes(direction)) throw new RangeError('Unknown traversal mode.');
    const order = data.map((_, i) => i); if (direction === 'reverse') order.reverse();
    const variable = { sum: 'Total', count: 'Count', max: 'Maximum' }[operation];
    const vars = { Index: null, [variable]: null };
    const trace = frames({ values: data, lower: 1, focus: [], variables: vars, done: false, visited: [] });
    trace.add({}, 'No assignments yet', 'Read the values and identify the first index to visit.', operation === 'max' ? 'Why can Maximum ← 0 fail for an all-negative array?' : `What initial value should ${variable} have?`);
    let answer = operation === 'max' ? data[order[0]] : 0;
    vars[variable] = answer;
    const visited = operation === 'max' ? [order[0]] : [];
    trace.add({ variables: vars, visited, focus: operation === 'max' ? [order[0]] : [] }, `${variable} ← ${operation === 'max' ? `Values[${order[0] + 1}]` : 0}`, operation === 'max' ? `Read the first element (${answer}) to initialise Maximum. Only the remaining elements need comparison.` : `${variable} starts at zero, before processing any element.`, visited.length === data.length ? 'Are there any remaining elements to compare?' : 'Which index is visited next?');
    for (const index of operation === 'max' ? order.slice(1) : order) {
      vars.Index = index + 1;
      trace.add({ variables: vars, focus: [index], visited }, `Index ← ${index + 1}`, `This visit reads Values[${index + 1}] = ${data[index]}.`, operation === 'sum' ? `What will Total become after adding ${data[index]}?` : operation === 'count' ? 'Is this value greater than zero? Does Count change?' : `Is ${data[index]} greater than Maximum (${answer})?`);
      const before = answer;
      if (operation === 'sum') answer += data[index];
      if (operation === 'count' && data[index] > 0) answer++;
      if (operation === 'max' && data[index] > answer) answer = data[index];
      vars[variable] = answer; visited.push(index);
      trace.add({ variables: vars, visited }, operation === 'sum' ? `Total ← ${before} + ${data[index]}` : operation === 'count' ? data[index] > 0 ? 'IF Values[Index] > 0 THEN Count ← Count + 1' : 'IF Values[Index] > 0: FALSE (Count unchanged)' : data[index] > before ? 'IF Values[Index] > Maximum THEN Maximum ← Values[Index]' : 'IF Values[Index] > Maximum: FALSE (Maximum unchanged)', `${variable}: ${before} → ${answer}. ${operation === 'count' ? 'Count measures qualifying elements, not their sum.' : operation === 'max' ? 'The maximum comes from the values visited so far.' : 'Total includes every value visited so far.'}`, visited.length < data.length ? 'Which index will the loop visit next?' : 'Have all elements been visited exactly once?');
    }
    trace.add({ done: true, focus: [] }, `OUTPUT ${variable}`, `${variable} = ${answer}. The ${direction} traversal visited all ${data.length} elements exactly once.`, 'Change the order or include negative values. Which results should stay the same?');
    return trace.list;
  }
  function matrixTrace(rows) {
    const matrix = rows.map(row => numbers(row, 4));
    if (matrix.length < 1 || matrix.length > 4 || matrix.some(row => row.length !== matrix[0].length)) throw new RangeError('Use 1–4 rows with the same number of columns (1–4).');
    const rowTotals = matrix.map(() => 0), columnTotals = matrix[0].map(() => 0);
    let grand = 0;
    const trace = frames({ matrix, rowTotals, columnTotals, grand, focus: [], variables: { Row: null, Column: null }, done: false });
    const teams = matrix.length, rounds = matrix[0].length;
    const size = `${teams} team${teams === 1 ? '' : 's'} × ${rounds} round${rounds === 1 ? '' : 's'}`;
    const question = teams > 1 ? 'Which index restarts for team 2?' : 'Which cell comes first? Add a second row to see an index restart.';
    trace.add({}, 'Initialise each total to 0', 'Row totals, column totals and the grand total start at zero.', `${size}. ${question}`);
    for (let r = 0; r < matrix.length; r++) for (let c = 0; c < matrix[r].length; c++) {
      trace.add({ focus: [r, c], variables: { Row: r + 1, Column: c + 1 } }, `Row ← ${r + 1}; Column ← ${c + 1}`, `Read Scores[${r + 1}, ${c + 1}] = ${matrix[r][c]}. The row index is written first.`, `Which row total and column total receive ${matrix[r][c]}?`);
      rowTotals[r] += matrix[r][c]; columnTotals[c] += matrix[r][c]; grand += matrix[r][c];
      const next = c < rounds - 1 ? 'Which cell comes next?' : r < teams - 1 ? 'When another row starts, where must Column restart?' : 'All cells visited. What will the program output?';
      trace.add({ rowTotals, columnTotals, grand }, 'RowTotal[Row] ← RowTotal[Row] + Scores[Row, Column]\nColumnTotal[Column] ← ColumnTotal[Column] + Scores[Row, Column]\nGrandTotal ← GrandTotal + Scores[Row, Column]', `Add ${matrix[r][c]} once to each relevant total. ${c === rounds - 1 ? 'The inner loop has reached the last column in this row.' : 'The next visit stays in this row and advances the column.'}`, next);
    }
    trace.add({ done: true, focus: [] }, 'OUTPUT GrandTotal', `GrandTotal = ${grand}. Adding the row totals or the column totals gives the same result.`, 'Try a rectangle rather than a square. Why do the two loops need different upper bounds?');
    return trace.list;
  }
  function searchTrace(values, target) {
    const data = numbers(values);
    if (!Number.isFinite(target)) throw new RangeError('Enter a numeric target.');
    const vars = { Index: 1, Found: false, Position: -1, Target: target };
    const trace = frames({ values: data, lower: 1, focus: [], variables: vars, done: false, visited: [] });
    const visited = [];
    trace.add({}, 'Index ← 1; Found ← FALSE; Position ← −1', '−1 is the not-found result in this example; valid array indices start at 1.', 'Does the current element equal Target?');
    for (let i = 0; i < data.length; i++) {
      vars.Index = i + 1;
      trace.add({ focus: [i], variables: vars, visited }, `IF Values[Index] = Target (${data[i]} = ${target})`, `Compare the value ${data[i]} at index ${i + 1} with target ${target}.`, 'Will Found change, or must Index advance?');
      visited.push(i);
      if (data[i] === target) {
        vars.Found = true; vars.Position = i + 1;
        trace.add({ variables: vars, visited, done: true }, 'Found ← TRUE; Position ← Index', `First match at index ${i + 1}. Stop: later duplicates are not visited.`, 'Change Target to an absent value, then to the first or last element.');
        return trace.list;
      }
      vars.Index = i + 2;
      trace.add({ variables: vars, visited, focus: [] }, 'Index ← Index + 1', i + 1 === data.length ? `Index becomes ${vars.Index}, beyond the upper bound. The loop ends before another array read.` : 'The comparison was false. Advance to the next index.', i + 1 === data.length ? 'What result represents no matching element?' : 'Which value will be compared next?');
    }
    trace.add({ done: true }, 'Loop ends: Index > UpperBound', 'Every element was checked. Found is FALSE and Position remains −1.', 'Explain why the target value and its array index are different concepts.');
    return trace.list;
  }
  function sortTrace(values, order = 'ascending', paired = false) {
    const data = numbers(values);
    if (!['ascending', 'descending'].includes(order)) throw new RangeError('Unknown sort order.');
    const ids = data.map((_,i) => String.fromCharCode(65 + i));
    const pairs = () => paired ? { ids } : {};
    const trace = frames({ ...pairs(), values: data, lower: 1, focus: [], variables: { Pass: 0, Index: null, Last: data.length, Temp: null, Swapped: false }, sortedFrom: data.length, done: false });
    const vars = { Pass: 0, Index: null, Last: data.length, Temp: null, Swapped: false };
    trace.add({}, 'Last ← UpperBound', 'Only adjacent values are compared. A complete pass moves an extreme value into its final position.', 'For this order, which adjacent pairs are out of order?');
    while (vars.Last > 1) {
      vars.Pass++; vars.Swapped = false; vars.Temp = null; if (paired) vars.TempID = null; vars.Index = 1;
      trace.add({ variables: vars, focus: [] }, 'Swapped ← FALSE; Index ← 1', `Pass ${vars.Pass} compares indices 1 to ${vars.Last - 1} with their right neighbours.`, 'Will the first pair need a swap?');
      for (let i = 0; i < vars.Last - 1; i++) {
        vars.Index = i + 1;
        const swap = order === 'ascending' ? data[i] > data[i + 1] : data[i] < data[i + 1];
        trace.add({ values: data, variables: vars, focus: [i, i + 1] }, `IF ${paired ? 'Rows[Index].Value' : 'Values[Index]'} ${order === 'ascending' ? '>' : '<'} ${paired ? 'Rows[Index + 1].Value' : 'Values[Index + 1]'}`, `${data[i]} ${order === 'ascending' ? '>' : '<'} ${data[i + 1]} is ${String(swap).toUpperCase()}. ${swap ? 'Save the left value before overwriting it.' : 'This pair stays in place; equal values do not swap.'}`, swap ? 'What must Temp store?' : 'Which adjacent pair is compared next?');
        if (swap) {
          vars.Temp = data[i];
          if (paired) vars.TempID = ids[i];
          trace.add({ variables: vars }, paired ? 'TempRow ← Rows[Index]' : 'Temp ← Values[Index]', `Temp preserves ${vars.Temp}. The array is unchanged so far.`, 'After copying the right value left, where is the old left value preserved?');
          data[i] = data[i + 1];
          if (paired) ids[i] = ids[i + 1];
          trace.add({ ...pairs(), values: data }, paired ? 'Rows[Index] ← Rows[Index + 1]' : 'Values[Index] ← Values[Index + 1]', 'The two array cells temporarily contain the same value. Temp still holds the value needed for the right cell.', 'What value should go into the right cell?');
          data[i + 1] = vars.Temp;
          if (paired) ids[i + 1] = vars.TempID;
          trace.add({ ...pairs(), values: data, variables: vars }, paired ? 'Rows[Index + 1] ← TempRow' : 'Values[Index + 1] ← Temp', 'The swap is complete. The two original values have exchanged positions.', 'Has one pair been processed, or has the whole pass finished?');
          vars.Swapped = true;
          trace.add({ variables: vars }, 'Swapped ← TRUE', 'At least one pair moved during this pass.', 'Which adjacent pair or boundary comes next?');
        }
      }
      vars.Last--;
      trace.add({ values: data, variables: vars, focus: [], sortedFrom: vars.Last }, 'Last ← Last − 1', `Pass ${vars.Pass} is complete. Index ${vars.Last + 1} is in its final position; the next pass uses a smaller bound.`, vars.Swapped && vars.Last > 1 ? 'Why can the next pass ignore the sorted end?' : 'Why is another pass unnecessary?');
      if (!vars.Swapped) break;
    }
    trace.add({ values: data, done: true, focus: [], sortedFrom: 0 }, 'Stop when no swaps occurred OR Last ≤ 1', `Sorted in ${order} order after ${vars.Pass} pass${vars.Pass === 1 ? '' : 'es'}.`, 'Try already sorted data, reversed data and duplicate values. Compare the number of passes.');
    return trace.list;
  }
  function createFile(lines = ['Asha', '', 'Ben']) {
    if (!Array.isArray(lines) || lines.length > 8 || lines.some(line => typeof line !== 'string' || line.length > 24)) throw new RangeError('Use at most 8 lines of at most 24 characters each.');
    return { stored: clone(lines), mode: null, pointer: null, variable: null, eof: null };
  }
  function fileAction(state, action, value = '') {
    const next = clone(state);
    if (['READ', 'WRITE', 'APPEND'].includes(action)) {
      if (state.mode) return reject(state, 'Close the current file handle before opening another mode.');
      next.mode = action; next.pointer = action === 'APPEND' ? next.stored.length : 0; next.eof = null;
      if (action === 'WRITE') next.stored = [];
      return outcome(next, true, `OPENFILE "Names.txt" FOR ${action}`, action === 'WRITE' ? 'WRITE opens an empty file, replacing the previous contents immediately in this model.' : action === 'APPEND' ? 'APPEND preserves existing lines and positions the next write at the end.' : 'READ begins before the first line. Stored contents are unchanged.');
    }
    if (action === 'close') {
      if (!state.mode) return reject(state, 'No file handle is open.');
      next.mode = null; next.pointer = null; next.eof = null;
      return outcome(next, true, 'CLOSEFILE "Names.txt"', 'The handle is closed. File contents remain available for the next open; the last variable value remains in working memory.');
    }
    if (action === 'read' || action === 'eof') {
      if (state.mode !== 'READ') return reject(state, 'Open the file FOR READ before reading or checking EOF.');
      next.eof = state.pointer >= state.stored.length;
      if (action === 'eof') return outcome(next, true, 'EOF("Names.txt")', `EOF is ${String(next.eof).toUpperCase()}: ${next.eof ? 'no unread line remains' : 'at least one unread line remains; a blank line is still a line'}. Checking EOF does not advance the position.`);
      if (next.eof) return reject(state, 'READFILE refused: EOF is TRUE. No unread line remains and the variable is unchanged.');
      next.variable = state.stored[state.pointer]; next.pointer++; next.eof = next.pointer >= next.stored.length;
      return outcome(next, true, 'READFILE "Names.txt", Name', `Line ${state.pointer + 1} is copied into Name ${next.variable === '' ? 'as an empty string (a valid blank line)' : `as "${next.variable}"`}. The next read position advances; stored data is unchanged.`);
    }
    if (action === 'write') {
      if (!['WRITE', 'APPEND'].includes(state.mode)) return reject(state, 'Open the file FOR WRITE or FOR APPEND before writing.');
      if (typeof value !== 'string' || value.length > 24 || /[\u0000-\u001f\u007f]/u.test(value) || state.stored.length >= 8) return reject(state, 'This display allows at most 8 lines, each with at most 24 printable characters.');
      next.stored.push(value); next.pointer = next.stored.length;
      return outcome(next, true, 'WRITEFILE "Names.txt", Line', `The input value Line is written as one ${value === '' ? 'blank ' : ''}line at the end. The stored file now contains ${next.stored.length} lines.`);
    }
    throw new RangeError('Unknown file action.');
  }
  function createStack(capacity = 5, values = []) {
    if (!whole(capacity, 1, 8) || values.length > capacity) throw new RangeError('Choose capacity 1–8; initial values must fit.');
    return { slots: Array.from({ length: capacity }, (_, i) => values[i] ?? null), top: values.length - 1, output: null };
  }
  function stackAction(state, action, value) {
    const next = clone(state);
    if (action === 'push') {
      if (state.top === state.slots.length - 1) return reject(state, 'Overflow: Top is at the last valid index. No value is pushed.');
      next.top++; next.slots[next.top] = value;
      return outcome(next, true, 'Top ← Top + 1\nStack[Top] ← NewItem', `Push stores ${value} at index ${next.top}. Top identifies the last occupied position.`);
    }
    if (action === 'pop') {
      if (state.top === -1) return reject(state, 'Underflow: Top = −1, so the stack is empty. No array element is read.');
      next.output = next.slots[next.top]; next.top--;
      return outcome(next, true, 'Item ← Stack[Top]\nTop ← Top − 1', `Pop returns ${next.output}. The old slot may retain stale data, but it is outside the active stack.`);
    }
    throw new RangeError('Unknown stack action.');
  }
  function createQueue(capacity = 5, values = []) {
    if (!whole(capacity, 1, 8) || values.length > capacity) throw new RangeError('Choose capacity 1–8; initial values must fit.');
    return { slots: Array.from({ length: capacity }, (_, i) => values[i] ?? null), front: 0, rear: values.length - 1, count: values.length, output: null };
  }
  function queueIndices(state) { return Array.from({ length: state.count }, (_, i) => (state.front + i) % state.slots.length); }
  function queueAction(state, action, value) {
    const next = clone(state), capacity = state.slots.length;
    if (action === 'enqueue') {
      if (state.count === capacity) return reject(state, 'Overflow: Count equals capacity. No item is enqueued and both pointers stay unchanged.');
      next.rear = (next.rear + 1) % capacity; next.slots[next.rear] = value; next.count++;
      return outcome(next, true, 'Rear ← (Rear + 1) MOD Capacity\nQueue[Rear] ← NewItem\nCount ← Count + 1', `Enqueue stores ${value} at index ${next.rear}. Rear identifies the last inserted item; Front identifies the next removal.`);
    }
    if (action === 'dequeue') {
      if (state.count === 0) return reject(state, 'Underflow: Count = 0. No item is read and both pointers stay unchanged.');
      next.output = next.slots[next.front]; next.front = (next.front + 1) % capacity; next.count--;
      return outcome(next, true, 'Item ← Queue[Front]\nFront ← (Front + 1) MOD Capacity\nCount ← Count − 1', `Dequeue returns ${next.output}. The former front slot is now free even if its old value remains visible.`);
    }
    throw new RangeError('Unknown queue action.');
  }
  function createLinked(values = ['Asha', 'Ben', 'Chen'], capacity = 6) {
    if (!whole(capacity, 1, 8) || values.length > capacity) throw new RangeError('Choose capacity 1–8; initial values must fit.');
    const order = [2, 0, 4, 1, 3, 5, 6, 7].filter(index => index < capacity);
    const slots = Array.from({ length: capacity }, () => ({ data: null, next: -1 }));
    order.forEach((slot, i) => { slots[slot] = { data: i < values.length ? values[i] : null, next: i === values.length - 1 || i === order.length - 1 ? -1 : order[i + 1] }; });
    return { slots, head: values.length ? order[0] : -1, freeHead: values.length < capacity ? order[values.length] : -1, output: null };
  }
  function chain(state, start = state.head) {
    const indices = [], seen = new Set();
    let p = start;
    while (p !== -1) {
      if (!whole(p, 0, state.slots.length - 1) || seen.has(p)) throw new Error('Invalid or cyclic linked-list chain.');
      seen.add(p); indices.push(p); p = state.slots[p].next;
    }
    return indices;
  }
  function linkedAction(state, action, position, value) {
    const active = chain(state), next = clone(state);
    if (!whole(position, 1, action === 'insert' ? active.length + 1 : active.length)) return reject(state, `Use a logical position from 1 to ${action === 'insert' ? active.length + 1 : active.length}. This is a position in the chain, not a physical array index.`);
    const offset = position - 1, previous = offset ? active[offset - 1] : -1;
    if (action === 'insert') {
      if (state.freeHead === -1) return reject(state, 'The free list is empty. All array slots are active; no insertion occurs.');
      const fresh = next.freeHead;
      next.freeHead = next.slots[fresh].next;
      next.slots[fresh] = { data: value, next: active[offset] ?? -1 };
      if (previous === -1) next.head = fresh; else next.slots[previous].next = fresh;
      return outcome(next, true, `New ← FreeHead\nFreeHead ← Next[New]\nData[New] ← NewItem\nNext[New] ← ${active[offset] ?? -1}\n${previous === -1 ? 'Head' : `Next[${previous}]`} ← New`, `Take free slot ${fresh}, preserve the remaining free chain, then link the new node at logical position ${position}. No existing data value moves.`);
    }
    const slot = active[offset];
    if (action === 'update') { next.slots[slot].data = value; return outcome(next, true, `Data[${slot}] ← NewItem`, `Follow ${offset} link${offset === 1 ? '' : 's'} from Head to physical slot ${slot}. Updating data leaves all links unchanged.`); }
    if (action === 'delete') {
      next.output = next.slots[slot].data;
      if (previous === -1) next.head = next.slots[slot].next; else next.slots[previous].next = next.slots[slot].next;
      next.slots[slot].next = next.freeHead; next.freeHead = slot;
      return outcome(next, true, `${previous === -1 ? 'Head' : `Next[${previous}]`} ← Next[${slot}]\nNext[${slot}] ← FreeHead\nFreeHead ← ${slot}`, `Unlink ${next.output} from slot ${slot}, then return that slot to the free list. Stale data may remain, but the node is no longer active.`);
    }
    throw new RangeError('Unknown linked-list action.');
  }
  function createBooking() { return { seats: ['Asha', null, 'Ben', null], waiting: [], undo: [], output: null }; }
  function bookingAction(state, action, seat, name) {
    const next = clone(state);
    if (action === 'undo') {
      if (!next.undo.length) return reject(state, 'No successful booking change is available to undo.');
      const snapshot = next.undo.pop();
      next.seats = snapshot.seats; next.waiting = snapshot.waiting; next.output = 'Previous successful change restored';
      return outcome(next, true, 'Previous ← POP(UndoStack)\nRestore seats and waiting queue', 'Undo uses last-in, first-out order. Rejected requests never create an undo entry.');
    }
    if (!whole(seat, 1, state.seats.length)) return reject(state, 'Choose seat 1–4.');
    if (action === 'book') {
      if (typeof name !== 'string' || !name.trim() || name.length > 16) return reject(state, 'Enter a name of 1–16 characters.');
      name = name.trim();
      if (state.seats.includes(name) || state.waiting.includes(name)) return reject(state, 'This person already has a seat or a place in the queue. No change or undo entry is made.');
      if (state.seats[seat - 1] !== null && state.waiting.length === 4) return reject(state, 'The chosen seat is occupied and the waiting queue is full. No change or undo entry is made.');
      next.undo.push({ seats: clone(state.seats), waiting: clone(state.waiting) });
      if (next.seats[seat - 1] === null) { next.seats[seat - 1] = name; next.output = `${name} booked seat ${seat}`; }
      else { next.waiting.push(name); next.output = `${name} joined the queue; accepts any next available seat`; }
      return outcome(next, true, 'Validate request\nPUSH previous state onto UndoStack\nAssign free seat OR ENQUEUE waiting person', `${next.output}. Exactly one undo entry is added for this successful change.`);
    }
    if (action === 'cancel') {
      if (next.seats[seat - 1] === null) return reject(state, 'This seat is already free. No change or undo entry is made.');
      next.undo.push({ seats: clone(state.seats), waiting: clone(state.waiting) });
      const removed = next.seats[seat - 1], promoted = next.waiting.shift() ?? null;
      next.seats[seat - 1] = promoted; next.output = promoted ? `${removed} cancelled; ${promoted} receives seat ${seat}` : `${removed} cancelled; seat ${seat} is free`;
      return outcome(next, true, 'PUSH previous state onto UndoStack\nCancel seat\nIF queue is not empty THEN assign DEQUEUE()', `${next.output}. The first waiting person has priority.`);
    }
    throw new RangeError('Unknown booking action.');
  }
  return { clone, numbers, createHistory, recordHistory, moveHistory, fieldTypes, createRecord, assignField, createArray, arrayAction, traversalTrace, matrixTrace, searchTrace, sortTrace, createFile, fileAction, createStack, stackAction, createQueue, queueIndices, queueAction, createLinked, chain, linkedAction, createBooking, bookingAction };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = S10Models;
if (typeof window !== 'undefined') window.S10Models = S10Models;

;
/* Section 10 experiments: manual stepping, editable examples and reversible local histories. */
(() => {
  'use strict';
  const M = window.S10Models;
  if (!M) return;
  const labs = [...document.querySelectorAll('.s10-lab')];
  const initial = new Map(labs.map(lab => [lab, lab.innerHTML]));
  const sessions = new WeakMap();
  const traces = new Set(['traverse', 'matrix', 'search', 'sort']);
  const find = (lab, role) => lab.querySelector(`[data-s10-role="${role}"]`);
  const value = (lab, role) => find(lab, role).value;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shown = item => item === null || item === undefined ? '—' : typeof item === 'boolean' ? String(item).toUpperCase() : String(item);
  const metrics = entries => `<div class="s10-metrics">${Object.entries(entries).map(([label, item]) => `<span>${esc(label)} = <strong>${esc(shown(item))}</strong></span>`).join('')}</div>`;
  const table = (headers, rows) => `<table><thead><tr>${headers.map(label => `<th scope="col">${esc(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(item => `<td>${esc(shown(item))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  function cells(values, options = {}) {
    const { lower = 0, focus = [], active, sortedFrom = values.length, labels = {}, visited = [] } = options;
    return `<div class="s10-cells">${values.map((item, index) => {
      const stale = active && !active.includes(index);
      const note = [labels[index], focus.includes(index) ? 'current' : index >= sortedFrom ? 'settled' : stale ? item === null ? 'free' : 'stale / free' : visited.includes(index) ? 'visited' : active ? 'active' : ''].filter(Boolean).join(' · ');
      return `<div class="s10-cell ${focus.includes(index) ? 'is-focus' : index >= sortedFrom ? 'is-settled' : stale ? 'is-stale' : ''}"><small>Index ${index + lower}</small><b>${esc(shown(item))}</b><em>${esc(note || ' ')}</em></div>`;
    }).join('')}</div>`;
  }
  function waitingOrder(items, indices) {
    if (!items.length) return '<p>Queue empty</p>';
    const headers = indices ? ['Removal', 'Array index', 'Item'] : ['Position', 'Person'];
    return '<div class="s10-order">' + table(headers, items.map((item, i) => [
      i === 0 ? '1 · front' : i + 1, ...(indices ? [indices[i]] : []), item
    ])) + '</div>';
  }
  function numeric(lab, role) {
    const text = value(lab, role).trim();
    if (!text || !Number.isFinite(Number(text))) throw new RangeError('Enter a finite number in every numeric input used by this operation.');
    return Number(text);
  }
  function itemValue(lab, role = 'item') {
    const text = value(lab, role).trim();
    if (!text || text.length > 16 || /[\u0000-\u001f\u007f]/u.test(text)) throw new RangeError('Use an item containing 1–16 printable characters.');
    return text;
  }
  function tell(lab, text, rejected = false) {
    const target = find(lab, 'status'); target.textContent = text; target.dataset.rejected = String(rejected);
  }
  const introductions = {
    records: ['TYPE BookingRecord', 'The declared field types describe a record structure. The displayed record contains the current field values.'],
    array: ['DECLARE Values : ARRAY[LowerBound:UpperBound] OF REAL', 'Read and write use the same bounds. A read returns the stored value; a write replaces it.'],
    files: ['No file handle is open', 'An open file handle tracks the access mode and the next position in the file.'],
    stack: ['Top ← −1', 'The stack starts empty. The first push increases Top to 0 before storing an item.'],
    queue: ['Front ← 0; Rear ← −1; Count ← 0', 'The queue starts empty. The first insertion increases Rear to 0.'],
    linked: ['Head and FreeHead are the two starting indices.', 'Logical order follows Next links. The active and free chains together cover every physical slot.'],
    booking: ['Seats: ARRAY[1:4]; Waiting: QUEUE; Undo: STACK', 'Two seats are occupied. Select a seat and predict whether a request changes the array, waiting queue or both.']
  };
  function prepare(lab) {
    const type = lab.dataset.s10Lab;
    let data;
    if (type === 'traverse') data = M.traversalTrace(value(lab, 'values'), value(lab, 'operation'), value(lab, 'direction'));
    if (type === 'matrix') data = M.matrixTrace(value(lab, 'matrix').split(';'));
    if (type === 'search') data = M.searchTrace(value(lab, 'values'), numeric(lab, 'target'));
    if (type === 'sort') data = M.sortTrace(value(lab, 'values'), value(lab, 'order'), value(lab, 'rows') === 'paired');
    if (type === 'records') data = M.createRecord();
    if (type === 'array') data = M.createArray(value(lab, 'values'), numeric(lab, 'lower'));
    if (type === 'files') data = M.createFile(value(lab, 'lines') === '' ? [] : value(lab, 'lines').replace(/\r/g, '').split('\n'));
    if (type === 'stack') data = M.createStack(numeric(lab, 'capacity'));
    if (type === 'queue') data = M.createQueue(numeric(lab, 'capacity'));
    if (type === 'linked') {
      const names = value(lab, 'names').trim() ? value(lab, 'names').split(',').map(name => name.trim()) : [];
      if (names.some(name => !name || name.length > 16)) throw new RangeError('Use 1–16 characters per item; separate items with commas.');
      data = M.createLinked(names, numeric(lab, 'capacity'));
    }
    if (type === 'booking') data = M.createBooking();
    const session = traces.has(type) ? { trace: data, index: 0, pending: false } : { history: M.createHistory({ state: data, line: introductions[type][0], message: introductions[type][1] }), pending: false };
    sessions.set(lab, session);
    lab.querySelectorAll('[data-s10-operation-disabled]').forEach(button => { button.disabled = false; delete button.dataset.s10OperationDisabled; });
    draw(lab);
  }
  function current(lab) {
    const session = sessions.get(lab);
    return session.trace ? session.trace[session.index] : session.history.present.state;
  }
  function prediction(lab, state) {
    const type = lab.dataset.s10Lab;
    if (traces.has(type)) return state.predict;
    if (type === 'records') return 'Which field will change? Does the new value match its declared data type?';
    if (type === 'array') return 'Is the selected index in bounds? What value will be read or overwritten?';
    if (type === 'files') return state.mode === 'READ' ? 'Is another line available? A blank line and end-of-file are different.' : state.mode ? 'Will writing preserve the current lines? What remains after CLOSEFILE?' : 'What will each open mode do to the stored file and its position?';
    if (type === 'stack') return `Top is ${state.top}. Which slot would PUSH use, and which value would POP return?`;
    if (type === 'queue') return `Count is ${state.count}. What will Front or Rear become after MOD ${state.slots.length}?`;
    if (type === 'linked') return 'Which links must change? Which free slot can an insertion use without losing the rest of the free chain?';
    return 'Which structure changes? Will this request succeed, and should it add an undo entry?';
  }
  function draw(lab) {
    const type = lab.dataset.s10Lab, session = sessions.get(lab), state = current(lab), display = find(lab, 'display');
    const frame = session.trace ? state : session.history.present;
    find(lab, 'line').textContent = frame.line;
    tell(lab, frame.why ?? frame.message);
    find(lab, 'prediction').innerHTML = `<strong>Predict:</strong> ${esc(prediction(lab, state))}`;
    if (session.trace) {
      find(lab, 'progress').textContent = `Step ${session.index + 1} of ${session.trace.length}${state.done ? ' · complete' : ''}`;
      lab.querySelector('[data-s10-action="back"]').disabled = session.index === 0 || session.pending;
      lab.querySelector('[data-s10-action="next"]').disabled = session.index === session.trace.length - 1 || session.pending;
    } else {
      find(lab, 'progress').textContent = `Operations shown: ${session.history.past.length}${session.history.future.length ? ` · ${session.history.future.length} available to replay` : ''}`;
      lab.querySelector('[data-s10-action="back"]').disabled = !session.history.past.length || session.pending;
      lab.querySelector('[data-s10-action="next"]').disabled = !session.history.future.length || session.pending;
    }
    const prev = session.trace ? session.trace[session.index - 1] : session.history.past.at(-1)?.state;
    if (state.values) display.innerHTML = cells(state.values, { lower: state.lower, labels:state.ids?.map(id => 'ID ' + id), focus: state.focus, sortedFrom: state.sortedFrom, visited: state.visited }) + metrics(state.variables ?? { LowerBound: state.lower, UpperBound: state.upper, 'Elements': state.values.length, 'Read result': state.output });
    if (type === 'records') display.innerHTML = table(['Booking field', 'Declared type', 'Current value'], Object.entries(M.fieldTypes).map(([field, dataType]) => [`Booking.${field}`, dataType, typeof state[field] === 'string' ? dataType === 'CHAR' ? `'${state[field]}'` : `"${state[field]}"` : dataType === 'REAL' && Number.isInteger(state[field]) ? state[field].toFixed(1) : shown(state[field])])) + '<p>Dot notation selects a field inside this one record.</p>';
    if (type === 'sort' && state.ids) {
      const temp = state.variables.TempID;
      display.insertAdjacentHTML('beforeend', '<p>Each row stores an ID and a value. Compare the values, move whole rows. TempRow = ' +
        (temp ? esc(temp) + ' / ' + esc(state.variables.Temp) : '—') + '</p>');
    }
    if (type === 'matrix') {
      display.innerHTML = `<table><thead><tr><th scope="col">Row / Column</th>${state.matrix[0].map((_, c) => `<th scope="col">Column ${c + 1}</th>`).join('')}<th scope="col">Row total</th></tr></thead><tbody>${state.matrix.map((row, r) => `<tr><th scope="row">Row ${r + 1}</th>${row.map((cell, c) => `<td${state.focus[0] === r && state.focus[1] === c ? ' class="is-focus"' : ''}>${esc(cell)}</td>`).join('')}<td>${state.rowTotals[r]}</td></tr>`).join('')}<tr><th scope="row">Column total</th>${state.columnTotals.map(total => `<td>${total}</td>`).join('')}<td><strong>${state.grand}</strong></td></tr></tbody></table>${metrics({ ...state.variables, GrandTotal: state.grand })}`;
    }
    if (type === 'files') {
      display.innerHTML = `<div class="s10-columns"><section><h4>Stored file: Names.txt</h4>${state.stored.length ? `<ol class="s10-lines">${state.stored.map((line, i) => `<li${state.mode === 'READ' && i === state.pointer ? ' class="is-focus"' : ''}>${line === '' ? '<em>"" · blank line</em>' : esc(line)}${state.mode === 'READ' && i === state.pointer ? ' ← next read' : ''}</li>`).join('')}</ol>` : '<p>Empty file · zero lines</p>'}</section><section><h4>Handle and working memory</h4>${metrics({ Mode: state.mode ?? 'closed', 'Next line': state.pointer === null ? '—' : state.pointer + 1, 'EOF result': state.eof })}<p><strong>Name =</strong> ${state.variable === null ? 'not assigned yet' : `"${esc(state.variable)}"${state.variable === '' ? ' (empty string)' : ''}`}</p></section></div>`;
    }
    if (type === 'stack') display.innerHTML = cells(state.slots, { active: state.slots.map((_, i) => i).filter(i => i <= state.top), labels: state.top >= 0 ? { [state.top]: 'Top' } : {} }) + metrics({ Top: state.top, Count: state.top + 1, Capacity: state.slots.length, 'Last returned': state.output });
    if (type === 'queue') {
      const active = M.queueIndices(state), labels = {};
      labels[state.front] = 'Front';
      if (state.rear >= 0) labels[state.rear] = `${labels[state.rear] ? `${labels[state.rear]} / ` : ''}Rear`;
      display.innerHTML = cells(state.slots, { active, labels }) + metrics({ Front: state.front, Rear: state.rear, Count: state.count, Capacity: state.slots.length, 'Last returned': state.output }) + waitingOrder(active.map(i => state.slots[i]), active);
    }
    if (type === 'linked') {
      const active = M.chain(state), free = M.chain(state, state.freeHead);
      const visits = Array.from({length: Math.max(active.length, free.length)}, (_, i) => {
        const index = active[i];
        return [i + 1, index, index == null ? null : state.slots[index].data, free[i]];
      });
      display.innerHTML = metrics({ Head: state.head, FreeHead: state.freeHead, 'Active nodes': active.length, 'Free nodes': free.length }) +
        '<div class="s10-columns s10-order"><section><h4>Physical storage</h4>' +
        table(['Index', 'Data', 'Next', 'List'], state.slots.map((node, i) => [i, node.data, node.next, active.includes(i) ? 'Active' : 'Free'])) +
        '</section><section><h4>Follow Next until −1</h4>' + table(['Visit', 'Active', 'Data', 'Free'], visits) +
        '</section></div>';
    }
    if (type === 'booking') display.innerHTML = `<h4>Seat array · null means free</h4>${cells(state.seats.map(name => name ?? 'free'), { lower: 1 })}<h4>Waiting queue</h4>${waitingOrder(state.waiting)}${metrics({ 'Queue count': state.waiting.length, 'Undo stack depth': state.undo.length })}<p>${esc(state.output ?? 'No operation has run yet.')}</p>`;
    if (prev) {
      if (type === 'linked') {
        const rows = display.querySelectorAll('.s10-order section:first-child tbody tr');
        for (const [i,node] of state.slots.entries()) {
          if (node.next !== prev.slots[i].next) rows[i].children[2].classList.add('is-changed');
          if (node.data !== prev.slots[i].data) rows[i].children[1].classList.add('is-changed');
        }
      }
      if (type === 'records') Object.keys(M.fieldTypes).forEach((field,i) => {
        if (prev[field] !== state[field]) display.querySelectorAll('tbody tr')[i].lastElementChild.classList.add('is-changed');
      });
      const items = state.values || state.slots || state.seats;
      const prior = prev.values || prev.slots || prev.seats;
      if (items && prior) display.querySelectorAll('.s10-cell').forEach((cell,i) => {
        if (items[i] !== prior[i] || state.ids?.[i] !== prev.ids?.[i]) cell.classList.add('is-changed');
      });
    }
  }
  function apply(lab, action) {
    const session = sessions.get(lab), state = current(lab), type = lab.dataset.s10Lab;
    let result;
    if (type === 'records') result = M.assignField(state, value(lab, 'field'), value(lab, 'field-value'));
    if (type === 'array') result = M.arrayAction(state, action, numeric(lab, 'index'), action === 'write' ? numeric(lab, 'item') : undefined);
    if (type === 'files') result = M.fileAction(state, action === 'open' ? value(lab, 'mode') : action, action === 'write' ? value(lab, 'line-value') : undefined);
    if (type === 'stack') result = M.stackAction(state, action, action === 'push' ? itemValue(lab) : undefined);
    if (type === 'queue') result = M.queueAction(state, action, action === 'enqueue' ? itemValue(lab) : undefined);
    if (type === 'linked') result = M.linkedAction(state, action, numeric(lab, 'position'), action !== 'delete' ? itemValue(lab) : undefined);
    if (type === 'booking') result = M.bookingAction(state, action, action !== 'undo' ? numeric(lab, 'seat') : undefined, action === 'book' ? itemValue(lab, 'name') : undefined);
    if (!result) return;
    if (result.ok) { session.history = M.recordHistory(session.history, { state: result.state, line: result.line, message: result.message }); draw(lab); }
    else { find(lab, 'line').textContent = result.line; tell(lab, result.message, true); }
  }
  function reset(lab) { lab.innerHTML = initial.get(lab); prepare(lab); }
  labs.forEach(lab => {
    try { prepare(lab); } catch (error) { tell(lab, error.message, true); }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.s10-lab [data-s10-action]');
    if (!button || button.disabled) return;
    const lab = button.closest('.s10-lab'), action = button.dataset.s10Action;
    try {
      if (action === 'reset') { reset(lab); return; }
      if (action === 'prepare') { prepare(lab); lab.querySelectorAll('.s10-setup').forEach(details => { details.open = false; }); return; }
      const session = sessions.get(lab);
      if (!session || session.pending) { tell(lab, 'Prepare the edited example before continuing.', true); return; }
      if (action === 'back' || action === 'next') {
        if (session.trace) session.index = Math.max(0, Math.min(session.trace.length - 1, session.index + (action === 'back' ? -1 : 1)));
        else session.history = M.moveHistory(session.history, action);
        draw(lab); return;
      }
      apply(lab, action);
    } catch (error) { tell(lab, error.message, true); }
  });
  document.addEventListener('input', event => {
    const lab = event.target.closest('.s10-lab');
    if (!lab) return;
    if (event.target.closest('.s10-setup')) {
      const session = sessions.get(lab); if (session) session.pending = true;
      lab.querySelectorAll('[data-s10-action]').forEach(button => {
        if (!['prepare', 'reset'].includes(button.dataset.s10Action)) {
          if (!button.disabled) button.dataset.s10OperationDisabled = 'true';
          button.disabled = true;
        }
      });
      tell(lab, 'Example edited. The diagram still shows the prepared data. Select Prepare new example to start a fresh trace.');
    } else {
      tell(lab, 'Request edited; no operation has executed. Predict the result, then select the operation.');
    }
  });
})();

// A fresh all-FALSE grid for each example isolates the two coordinates.
for(const seats of document.querySelectorAll('.s10-seating')){
  seats.addEventListener('click',event=>{
    const target=event.target.closest('button[data-seat]');
    if(!target)return;
    for(const cell of seats.querySelectorAll('button'))cell.setAttribute('aria-pressed',String(cell===target));
    seats.nextElementSibling.value='Seats['+target.dataset.seat+'] ← TRUE';
  });
}

for (const lookup of document.querySelectorAll('.s10-lookup')) {
  lookup.addEventListener('click', event => {
    const chosen = event.target.closest('button[data-score]');
    if (!chosen) return;
    const score = chosen.dataset.score;
    const cells = lookup.querySelectorAll('[aria-pressed]');
    for (const cell of cells) cell.setAttribute('aria-pressed', String(cell === chosen));
    const result = lookup.querySelector('output');
    if (score === 'reset') {
      result.value = 'Pick a score to test.';
    } else if (Number(score) < 0 || Number(score) >= cells.length) {
      result.value = score + ' is outside 0 to 6. No array access.';
    } else {
      result.value = 'Allowed[' + score + '] = ' + (cells[score].querySelector('b').textContent === 'T' ? 'TRUE' : 'FALSE');
    }
  });
}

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
