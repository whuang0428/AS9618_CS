const launcher = document.querySelector('[data-s8-dbms]');
if (launcher) startWorkbench(launcher);

function startWorkbench(host) {
  const config = JSON.parse(host.querySelector('[data-dbms-config]').textContent);
  const dialog = host.querySelector('[data-dbms-dialog]');
  const params = new URLSearchParams(location.search);
  const back = host.querySelector('[data-return]');
  if (/^[a-z0-9_-]+$/i.test(params.get('from') || '')) back.hash = params.get('from');
  const field = name => dialog.querySelector(`[data-dbms-field="${name}"]`);
  const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const identifier = value => `"${String(value).replaceAll('"', '""')}"`;
  const literal = value => `'${String(value).replaceAll("'", "''")}'`;
  const store = createSnapshotStore();
  // A new fixture/engine version gets a new key; older student work is retained.
  const storeId = `${location.pathname}:${config.id}:${config.engineVersion}:${config.seedVersion}:${config.formatVersion}`;
  let saved = null, currentSnapshot = null, teachingBackup = null, state = null;
  let worker = null, requestId = 0, waiting = null, busy = false, ready = false;
  let temporary = false, incompatible = false, outage = false, mode = 'guided', activePanel = 'data', storageReason = '';
  const aliases = { model: 'schema', security: 'users', developer: 'sql' };

  function table(headers, rows, label) {
    const value = cell => cell === null ? '<span class="s8-dbms-null">NULL</span>' : escape(typeof cell === 'boolean' ? String(cell).toUpperCase() : cell instanceof Date ? cell.toISOString().slice(0, 10) : cell);
    return `<div class="s8-dbms-table" tabindex="0" role="region" aria-label="${escape(label)}"><table><thead><tr>${headers.map(header => `<th scope="col">${escape(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${value(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length ? '' : '<p>No records.</p>'}`;
  }
  function status(message, error = false) {
    field('status').textContent = message;
    field('status').dataset.error = String(error);
  }
  function storageStatus() {
    field('storage').dataset.temporary = String(temporary);
    field('storage').textContent = temporary
      ? `Temporary mode: changes remain on this page but are not saved across lessons or reloads. ${storageReason} Retry browser save when storage is available.`
      : saved ? `Saved in this browser · revision ${saved.revision} · ${new Date(saved.savedAt).toLocaleString('en-GB')}` : 'Loading browser storage…';
  }
  function setBusy(value) {
    busy = value;
    dialog.setAttribute('aria-busy', String(value));
    if (value) document.documentElement.dataset.s8DbmsBusy = 'true';
    else delete document.documentElement.dataset.s8DbmsBusy;
    dialog.querySelectorAll('button, select, input').forEach(control => { control.disabled = value; });
    field('editor').readOnly = value || mode === 'guided';
  }
  function stopWorker(message) {
    worker?.terminate(); worker = null;
    if (waiting) { clearTimeout(waiting.timer); waiting.reject(new Error(message)); waiting = null; }
  }
  function request(action, options = {}) {
    if (!worker) {
      worker = libraryWorker();
      worker.onmessage = ({ data }) => {
        if (!waiting || data.requestId !== waiting.id) return;
        const pending = waiting; waiting = null; clearTimeout(pending.timer);
        if (data.fatal) { worker.terminate(); worker = null; pending.reject(new Error(data.fatal.message)); } else pending.resolve(data.value);
      };
      worker.onerror = () => stopWorker('The local SQL engine stopped. The last completed snapshot is preserved. Run again to recover.');
    }
    return new Promise((resolve, reject) => {
      const id = ++requestId;
      const timer = setTimeout(() => stopWorker('The SQL operation took too long and was stopped. Its unfinished changes were discarded; the last completed snapshot will be restored.'), ready && action === 'run' ? 20000 : 45000);
      waiting = { id, timer, resolve, reject };
      worker.postMessage({ requestId: id, config, snapshot: currentSnapshot, action, ...options });
    });
  }
  function selectPanel(name, focus = false) {
    const panel = Object.hasOwn(aliases, name) ? aliases[name] : name;
    activePanel = [...dialog.querySelectorAll('[data-dbms-view]')].some(el => el.dataset.dbmsView === panel) ? panel : 'data';
    dialog.querySelectorAll('[data-dbms-view]').forEach(panel => { panel.hidden = panel.dataset.dbmsView !== activePanel; });
    dialog.querySelectorAll('[data-dbms-panel]').forEach(tab => {
      const selected = tab.dataset.dbmsPanel === activePanel;
      tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
  }
  function chooseExample(id, goToSql = false) {
    if (!Object.hasOwn(config.examples, id)) return;
    const item = config.examples[id];
    field('example').value = id === 'dictionary-add-email' ? 'dictionary-add-note' : id;
    field('editor').value = item.sql;
    field('example-note').textContent = 'Loaded in the editor, not executed. ' + (item.note || 'Predict the result using the current records.');
    if (ready) status('Loaded. Select Run SQL to submit this request.');
    clearOutput();
    setMode('guided');
    if (goToSql) {
      selectPanel('sql');
      field('editor').scrollIntoView({block: 'center'});
    }
  }
  function clearOutput() {
    field('results').textContent = 'Select Run SQL to execute the statement.';
    field('plan-details').open = false;
    field('plan').textContent = 'Select Explain query plan for a single statement.';
  }
  function setMode(value) {
    mode = value;
    field('editor').readOnly = busy || value === 'guided';
    dialog.querySelectorAll('[data-dbms-action="guided"], [data-dbms-action="free"]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.dbmsAction === value)));
    if (value === 'free') field('editor').focus({ preventScroll: true });
  }
  function renderRecords() {
    if (!state) return;
    const selected = state.tables.find(item => item.name === field('table').value);
    field('records').innerHTML = outage ? '<p class="s8-dbms-no-records">Simulated outage: live data are unavailable. Restore the teaching backup to continue.</p>' : selected
      ? selected.denied ? '<p class="s8-dbms-no-records">Access denied: this user has no SELECT access right for this table. Its records are not displayed.</p>' : table(selected.fields, selected.rows, `${selected.name} current records`) + (selected.truncated ? '<p>Showing the first 50 records.</p>' : '')
      : '<p>No user tables in this database. Create a table in Developer & SQL.</p>';
  }
  function render(value) {
    state = value;
    field('connected').textContent = `Connected: ${state.database} · user: ${state.user}`;
    field('database').innerHTML = state.databases.map(name => `<option value="${escape(name)}"${name === state.database ? ' selected' : ''}>${escape(name)}</option>`).join('');
    field('user').value = state.user;
    const options = state.tables.map(item => `<option value="${escape(item.name)}">${escape(item.name)}</option>`).join('');
    for (const selector of [field('table'), ...dialog.querySelectorAll('[data-dbms-table-options]')]) {
      const selected = selector.value; selector.innerHTML = options;
      if (state.tables.some(item => item.name === selected)) selector.value = selected;
    }
    renderRecords();
    const constraints = state.tables.flatMap(item => item.constraints.map(constraint => [item.name, constraint.type === 'p' ? 'Primary key' : constraint.type === 'f' ? 'Foreign key' : constraint.type === 'u' ? 'Unique' : constraint.type === 'c' ? 'Check' : constraint.type === 'n' ? 'Not null' : constraint.type, constraint.definition]));
    field('constraints').innerHTML = table(['Table', 'Rule', 'Definition enforced by PostgreSQL'], constraints, 'Declared integrity constraints');
    const cards = state.tables.map(item => `<article><h4>${escape(item.name)}</h4><ul>${item.columns.map(column => `<li><code>${escape(column.column_name)}</code> ${escape(column.data_type)}${column.character_maximum_length ? `(${column.character_maximum_length})` : ''}</li>`).join('')}</ul></article>`).join('');
    const relationships = state.tables.flatMap(item => item.references.map(reference => `<li><code>${escape(item.name)}.${escape(reference.column_name)}</code> → <code>${escape(reference.target_table)}.${escape(reference.target_column)}</code> (foreign key)</li>`));
    field('schema').innerHTML = `<div class="s8-dbms-schema">${cards || '<p>The schema has no user tables yet.</p>'}</div><h4>Foreign-key relationships</h4><ul class="s8-dbms-relations">${relationships.join('') || '<li>No declared foreign keys.</li>'}</ul><p>The initial model has Member 1:M Loan, Copy 1:M Loan and Book 1:M Copy. The many-to-many relationship between Member and Copy over the borrowing history is implemented using Loan and two one-to-many relationships. MemberCard.MemberID is both primary key and foreign key, so each member has at most one current card. Requiring every member to have a card is an additional business rule.</p>`;
    const dictionary = state.tables.flatMap(item => item.columns.map(column => [item.name, column.column_name, column.data_type, column.character_maximum_length ?? '—', column.is_nullable, column.column_default ?? '—']));
    field('dictionary').innerHTML = table(['Table', 'Attribute', 'Data type', 'Maximum characters', 'NULL allowed', 'Default'], dictionary, 'Live data dictionary') + '<h4>Key constraints and validation rules</h4>' + table(['Table', 'Rule', 'Definition'], constraints, 'Dictionary constraints') + '<h4>Indexes</h4>' + table(['Table', 'Index', 'Definition'], state.tables.flatMap(item => item.indexes.map(index => [item.name, index.indexname, index.indexdef])), 'Declared indexes');
    field('permissions').innerHTML = table(['User / role', 'Member of group'], state.memberships.map(item => [item.member, item.group_name]), 'Role membership') + '<details><summary>Access rights assigned to users and groups</summary>' + table(['User or group', 'Table', 'Access right'], state.grants.map(grant => [grant.grantee, grant.table_name, grant.privilege_type]), 'Database grants') + '</details><p>Administrator is the database owner. A user receives access rights assigned directly to that user and rights inherited from their groups.</p>';
    field('backup-label').textContent = teachingBackup ? `Teaching backup: ${new Date(teachingBackup.createdAt).toLocaleString('en-GB')} · connected database ${teachingBackup.snapshot.database}. ${outage ? 'Live data are currently unavailable.' : ''}` : 'No teaching backup has been made.';
    storageStatus();
  }
  // Compare complete, readable tables only. Match records on their declared
  // single-column primary key, never on their position in the ordered result.
  function changedValues(previous) {
    const changes = [];
    for (const item of state.tables) {
      const old = previous.tables.find(t => t.name === item.name);
      if (!old || old.truncated || item.truncated || old.denied || item.denied) continue;
      if (JSON.stringify(old.fields) !== JSON.stringify(item.fields)) continue;
      const key = item.fields[0];
      const hasKey = t => t.constraints.some(c => c.type === 'p' && c.definition === `PRIMARY KEY (${key})`);
      if (!hasKey(item) || !hasKey(old)) continue;
      const byKey = t => new Map(t.rows.map(row => [String(row[0]), row]));
      const before = byKey(old), after = byKey(item);
      for (const id of new Set([...before.keys(), ...after.keys()])) {
        const a = before.get(id), b = after.get(id);
        if (!a || !b) {
          changes.push([`${key} ${id}`, item.name, a ? 'Present' : 'Absent', b ? 'Present' : 'Absent']);
          continue;
        }
        item.fields.forEach((fieldName, i) => {
          if (String(a[i]) !== String(b[i]) || typeof a[i] !== typeof b[i]) changes.push([`${key} ${id}`, fieldName, a[i], b[i]]);
        });
      }
    }
    return changes.length ? '<h4>Changes in the data</h4>' + table(['Key', 'Field / table', 'Before', 'After'], changes, 'Changes in the data') : '';
  }
  function renderResults(response, previous) {
    field('example-note').textContent = response.error ? 'Request rejected. Check the error and the current records.' : response.plan ? 'EXPLAIN only. The statement has not run.' : `Executed on ${state.database} as ${state.user}.`;
    field('results').innerHTML = response.error ? `<p class="rejected">${escape(explainError(response.error))}</p>` : response.results.map((result, index) => result.fields.length
      ? `<h4>${response.results.length > 1 ? `Statement ${index + 1} · ` : ''}${result.rowCount} result row${result.rowCount === 1 ? '' : 's'}</h4>${table(result.fields, result.rows, 'SQL result')}${result.rowCount > 100 ? '<p>Showing the first 100 result rows.</p>' : ''}`
      : `<p>${escape(result.command)} completed${['INSERT', 'UPDATE', 'DELETE'].includes(result.command) ? ` · ${result.affectedRows} record${result.affectedRows === 1 ? '' : 's'} affected` : ''}.</p>`).join('') || '<p>Operation completed. Inspect the current structure and records.</p>';
    if (response.ok && !response.plan) field('results').insertAdjacentHTML('beforeend', changedValues(previous));
    field('plan-details').open = false;
    if (response.plan) {
      field('results').textContent = 'Plan only. PostgreSQL did not run the statement.';
      const walk = (node, depth = 0) => [{ depth, text: [node['Node Type'], node['Relation Name'] ? `on ${node['Relation Name']}` : '', node['Index Name'] ? `using ${node['Index Name']}` : '', node['Filter'] ? `filter: ${node['Filter']}` : '', node['Plan Rows'] !== undefined ? `estimated rows: ${node['Plan Rows']}` : ''].filter(Boolean).join(' · ') }, ...(node.Plans || []).flatMap(child => walk(child, depth + 1))];
      const steps = response.plan.flatMap(item => item.Plan ? walk(item.Plan) : []);
      field('plan').innerHTML = `<div class="s8-dbms-plan"><ol>${steps.map(item => `<li style="margin-left:${item.depth}rem">${escape(item.text)}</li>`).join('')}</ol><details><summary>PostgreSQL plan JSON</summary><pre>${escape(JSON.stringify(response.plan, null, 2))}</pre></details></div>`;
      field('plan-details').open = true;
    } else field('plan').innerHTML = '<p>Select Explain query plan for the current statement.</p>';
  }
  const explainError = error => {
    const messages = { '23505': 'A primary or unique key already has that value.', '23503': 'This would break a declared foreign-key reference.', '23502': 'A NOT NULL attribute is missing.', '23514': 'The value violates a CHECK rule.', '42501': 'This user does not have the required access right.', '42P07': 'The table already exists in the connected database.', '42P04': 'That database already exists. Select it and Connect.', '42701': 'The attribute already exists.', '42P01': 'The table is not present in the connected database.', '42601': 'PostgreSQL could not parse this SQL.', '22001': 'Text exceeds the declared maximum length.' };
    return [messages[error.code], error.message, error.detail, error.hint].filter(Boolean).join(' ');
  };
  function adoptRecord(record) {
    saved = record;
    teachingBackup = record?.teachingBackup || null;
    outage = record?.outage || false;
    currentSnapshot = record?.snapshot || null;
  }
  async function persist() {
    if (temporary || incompatible) { storageStatus(); return; }
    const record = { formatVersion: config.formatVersion, seedVersion: config.seedVersion, engineVersion: config.engineVersion, snapshot: currentSnapshot, teachingBackup, outage };
    try { saved = await store.commit(storeId, saved?.revision ?? 0, record); storageStatus(); }
    catch (error) {
      if (error instanceof SnapshotConflict || error.name === 'SnapshotConflict') {
        const latest = await store.read(storeId);
        adoptRecord(latest);
        const restored = await request('restore', { snapshot: currentSnapshot });
        currentSnapshot = restored.snapshot; render(restored.state);
        field('results').innerHTML = '<p>The conflicting operation was not saved. The latest shared library has been restored. Your SQL remains in the editor.</p>';
        throw error;
      }
      temporary = true; storageReason = error.message; storageStatus();
      status(`The SQL operation completed, but browser storage failed: ${error.message}. Current changes remain on this page.`, true);
    }
  }
  async function initialise() {
    if (ready) return;
    try {
      const record = await store.read(storeId);
      if (!compatibleSnapshot(record, config)) { incompatible = true; temporary = true; throw new Error('The saved workspace has an incompatible version. It has been preserved; this page uses a temporary library.'); }
      adoptRecord(record);
    } catch (error) { temporary = true; storageReason = error.message; storageStatus(); }
    let response;
    try { response = await request('init'); }
    catch (error) {
      stopWorker('The saved workspace could not be opened.');
      if (!currentSnapshot) throw error;
      incompatible = true; temporary = true;
      throw new Error(`The saved workspace could not be opened and has been preserved. Select Restore starting library to use a temporary copy. ${error.message}`);
    }
    currentSnapshot = response.snapshot; ready = true; render(response.state);
    if (!saved) await persist();
  }
  async function run(action, options = {}) {
    if (busy) return;
    setBusy(true); status(ready ? 'Working locally and saving the workspace…' : 'Starting the local database…');
    try {
      if (action === 'reset' && incompatible) { currentSnapshot = null; ready = true; }
      else await initialise();
      if (!temporary) {
        try {
          const latest = await store.read(storeId);
          if (latest && latest.revision !== saved?.revision) {
            adoptRecord(latest);
            const latestState = await request('restore', { snapshot: currentSnapshot });
            currentSnapshot = latestState.snapshot; render(latestState.state);
            clearOutput();
            status('Another tab saved changes. Review the updated database and user before repeating your request.', true);
            return;
          }
        } catch (error) { temporary = true; storageReason = error.message; storageStatus(); }
      }
      if (action === 'init') { status('Ready. Predict a result before making a change.'); return; }
      if (action === 'retry-save') {
        if (incompatible) throw new Error('The old saved workspace is incompatible and has been preserved. This temporary copy will not overwrite it.');
        temporary = false; await persist();
        if (!temporary) status('The current workspace is saved in this browser.');
        return;
      }
      if (outage && !['restore', 'reset', 'user'].includes(action)) throw new Error('This is a simulated outage. Restore the teaching backup or restore the starting library to make data available.');
      if (['backup', 'restore', 'outage'].includes(action) && state?.user !== 'postgres') throw new Error('Select Administrator to carry out this backup or recovery procedure.');
      if (action === 'restore' && !teachingBackup) throw new Error('No teaching backup exists. Restore the starting library if needed.');
      const engineAction = ['backup', 'outage'].includes(action) ? 'inspect' : action;
      const response = await request(engineAction, action === 'restore' ? { snapshot: teachingBackup.snapshot } : options);
      currentSnapshot = response.snapshot;
      if (response.ok) {
        if (action === 'backup') teachingBackup = { snapshot: currentSnapshot, createdAt: new Date().toISOString() };
        if (action === 'outage') outage = true;
        if (action === 'restore') outage = false;
        if (action === 'reset') { outage = false; teachingBackup = null; }
      }
      const previous = state;
      render(response.state);
      if (['run', 'plan'].includes(action)) renderResults(response, previous);
      else if (['connect', 'user', 'outage', 'reset', 'restore'].includes(action)) {
        dialog.querySelectorAll('form output').forEach(output => output.remove());
        clearOutput();
        field('example-note').textContent = 'The editor still holds the previous request. Check the database and user before running.';
      }
      await persist();
      if (response.error) status(explainError(response.error), true);
      else if (!temporary) status(action === 'backup' ? 'Teaching backup created. Make a later change, then restore to compare.' : action === 'restore' ? 'Teaching backup restored. Changes made after its time are absent.' : action === 'outage' ? 'Simulated outage: the live data are unavailable. Restore your teaching backup.' : action === 'reset' ? 'The shared library and its roles are back to the starting state.' : action === 'connect' ? `Connected to ${response.state.database}. Its tables are shown in Data and Schema.` : action === 'plan' ? 'PostgreSQL returned its plan. EXPLAIN did not execute the statement.' : 'Completed and saved. Compare the current data and schema with your prediction.');
      else if (response.ok) status('Completed in temporary mode. Current changes remain on this page; browser saving is unavailable.');
    } catch (error) {
      if (waiting) stopWorker(error.message);
      status(error.message, true);
    } finally {
      setBusy(false);
      storageStatus();
      if (activePanel === 'sql' && ['run', 'plan'].includes(action)) {
        field(action === 'plan' ? 'plan-details' : 'results').scrollIntoView({block:'nearest'});
      }
    }
  }

  dialog.addEventListener('click', event => {
    const tab = event.target.closest('[data-dbms-panel]');
    if (tab) { selectPanel(tab.dataset.dbmsPanel); return; }
    const example = event.target.closest('[data-dbms-example]');
    if (example) { chooseExample(example.dataset.dbmsExample, true); return; }
    const button = event.target.closest('[data-dbms-action]');
    if (!button) return;
    const action = button.dataset.dbmsAction;
    if (action === 'guided') { chooseExample(field('example').value); return; }
    if (action === 'free') { setMode(action); return; }
    if (action === 'reset' && !window.confirm('Restore the starting library? This replaces the chapter’s changes and removes its teaching backup.')) return;
    if (action === 'restore' && teachingBackup && !window.confirm('Restore the teaching backup? Changes after its time will be removed from the shared library.')) return;
    if (action === 'backup' && teachingBackup && !window.confirm('Replace the existing teaching backup with the current state?')) return;
    run(action, action === 'connect' ? { database: field('database').value } : action === 'user' ? { user: field('user').value } : ['run', 'plan'].includes(action) ? { sql: field('editor').value } : {});
  });
  dialog.addEventListener('change', event => {
    if (event.target === field('example')) chooseExample(event.target.value);
    if (event.target === field('table')) renderRecords();
  });
  dialog.addEventListener('submit', async event => {
    const form = event.target.closest('[data-dbms-form]');
    if (!form) return;
    event.preventDefault();
    const values = new FormData(form);
    let sql;
    if (form.dataset.dbmsForm === 'member') {
      const id = Number(values.get('memberid'));
      if (!Number.isSafeInteger(id) || id < 1) { status('Use a positive whole-number MemberID for this form.', true); return; }
      sql = `INSERT INTO Member (MemberID, MemberName, SchoolEmail, TutorGroup, Active) VALUES (${id}, ${literal(values.get('membername'))}, ${literal(values.get('email'))}, ${literal(values.get('tutorgroup'))}, TRUE);`;
    } else if (form.dataset.dbmsForm === 'column') {
      const type = values.get('type');
      if (!['VARCHAR(80)', 'CHARACTER(1)', 'BOOLEAN', 'INTEGER', 'REAL', 'DATE', 'TIME'].includes(type)) return;
      // Match PostgreSQL's unquoted names in the accompanying teaching SQL.
      sql = `ALTER TABLE ${identifier(values.get('table'))} ADD ${identifier(String(values.get('column')).toLowerCase())} ${type};`;
    } else if (form.dataset.dbmsForm === 'grant') {
      const operation = values.get('operation'), privilege = values.get('privilege');
      if (!['GRANT', 'REVOKE'].includes(operation) || !['SELECT', 'INSERT', 'UPDATE', 'DELETE'].includes(privilege)) return;
      sql = `${operation} ${privilege} ON ${identifier(values.get('table'))} ${operation === 'GRANT' ? 'TO' : 'FROM'} ${identifier(values.get('subject'))};`;
    }
    if (sql) {
      field('editor').value = sql;
      setMode('free');
      const output = form.querySelector('output') || form.appendChild(document.createElement('output'));
      output.textContent = 'Running the form request…';
      await run('run', { sql });
      output.innerHTML = `<code>${escape(sql)}</code><br>${escape(field('status').textContent)}`;
      output.scrollIntoView({block:'nearest'});
    }
  });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.target === field('editor') && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run('run', { sql: field('editor').value }); }
    const tab = event.target.closest('[data-dbms-panel]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const tabs = [...dialog.querySelectorAll('[data-dbms-panel]')], index = tabs.indexOf(tab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectPanel(tabs[next].dataset.dbmsPanel, true);
    }
  });
  field('editor').addEventListener('input', () => {
    field('example-note').textContent = 'Edited SQL. Run the statement to see the new result.';
    clearOutput();
  });
  window.addEventListener('beforeunload', event => { if (busy) { event.preventDefault(); event.returnValue = ''; } });
  selectPanel(params.get('panel') || (params.get('example') ? 'sql' : 'data'));
  const example = params.get('example');
  chooseExample(Object.hasOwn(config.examples, example) ? example : 'default');
  if ([...field('table').options].some(item => item.value === params.get('table'))) field('table').value = params.get('table');
  run('init');
}
