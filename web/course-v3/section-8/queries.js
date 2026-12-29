(() => {
  'use strict';
  const {section,walk,pick,summary,task,table,read,lab,load,code,sql,rows,checkpoint} = S8;
  const {Member,Loan,Book,Copy} = rows;
  const loans = Loan.map(([id,m,copy,date,,fee,returned]) => {
    const [,name,,group] = Member.find(r=>r[0]===m);
    return {id,m,copy,date,fee,returned,name,group};
  });
  const bool = v => v?'TRUE':'FALSE';
  const sum = values => values.reduce((a,b)=>a+b,0);
  const names = list => list.map(r=>r.id).join(', ') || 'none';
  const reveal = (value,active=true) => active?`<mark>${value}</mark>`:value;
  const mute = value => `<span class="q8-dim">${value}</span>`;
  const pending = '<span class="q8-pending" aria-label="Pending">—</span>';
  const tag = text => `<h2 class="q8-tag">${text}</h2>`;
  const note = text => `<p class="q8-note">${text}</p>`;
  const ask = text => `<p class="q8-ask">${text}</p>`;
  const pair = (a,b,style='') => `<div class="q8-pair ${style}"><div>${a}</div><div>${b}</div></div>`;
  const bar = (...items) => `<div class="q8-bar">${items.join('')}</div>`;
  const board = html => `<div class="q8">${html}</div>`;
  const lesson = (id,title,labels,draw) => walk(id,title,labels,(n,s={})=>board(draw(n,s)));
  const recap = (id,title,body) => summary(id,title,board(body));
  const steps = first => [first,...loans.map(r=>'Loan '+r.id)];
  const grid = (heads,data,style='') => table(heads.map(h=>h.replace(/([a-z])([A-Z])/g,'$1<wbr>$2')),data,'q8-grid '+style);
  const safe = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;');
  // All listings come from the fixed teaching examples. The highlighted lines are the ones under inspection.
  function listing(text,active=[]) {
    const lines=text.split('\n').map((line,i)=>{
      const syntax=safe(line).replace(/('[^']*')|\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|ON|AS|INNER JOIN|SUM|COUNT|AVG|INSERT INTO|UPDATE|DELETE FROM|VALUES|SET|TRUE|FALSE|NULL|DATE|ASC|DESC)\b/g,
        (token,quoted)=>quoted?`<i>${token}</i>`:`<b>${token}</b>`);
      return active.includes(i)?`<span class="q8-current">${syntax}</span>`:syntax;
    });
    return `<pre class="q8-sql">${lines.join('\n')}</pre>`;
  }
  const dataLink = () => lab('data','Inspect loans','','loan');
  const memberHeads = ['MemberID','MemberName','SchoolEmail','TutorGroup','Active'];
  const memberRows = Member.map(([id,name,email,group,active])=>[id,name,email,group,bool(active)]);
  const baseHeads = ['LoanID','MemberID','Fee','Returned'];
  const baseRow = r => [r.id,r.m,r.fee,bool(r.returned)];
  const base = (list=loans) => grid(baseHeads,list.map(baseRow));
  const sortByFee = (a,b) => b.fee-a.fee || a.id-b.id;

  section('8.3 · Querying records');
  lesson('select','SELECT and FROM',['Read','Find fields','Show output'],(n,s)=>{
    const all=s.fields==='all';
    const project=row=>row.filter((v,i)=>all||i<2);
    const light=row=>row.map((v,i)=>all||i<2?reveal(v):mute(v));
    const fields=all?'*':'MemberID, MemberName';
    return bar(pick('fields',s.fields||'two',{two:'ID and name',all:'All fields'},'Request'),
        lab('data','Inspect members','','member'),load('select','Load ID and name'))+
      pair(listing(sql.select.replace('MemberID, MemberName',fields),[[1],[0],[2]][n]),
        note(['FROM names the source table. SELECT lists the fields to display. Which fields will the desk see?',
          'The star (*) selects every field. A comma separates named fields. How many members will remain?',
          'Four rows. ORDER BY MemberID puts the smallest ID first. The stored Member records are unchanged.'][n]))+
      tag(n===2?'Predicted result':'Member · Starting records')+
      grid(n===2?project(memberHeads):memberHeads,memberRows.map(row=>n===2?project(row):n?light(row):row),'q8-members')+
      note('Check for four members and five loans in Data. Use Administrator in librarybuild. This example uses the original fields. If you added Note, * includes it too.');
  });

  lesson('where','WHERE · test a condition',['Predict','Check returns','Check fees','Show output'],n=>{
    const rule=r=>!r.returned&&r.fee>=3;
    const plot=n===3?grid(['LoanID','Fee'],loans.filter(rule).map(r=>[r.id,r.fee])):
      grid(['LoanID','Returned','Fee','Keep?'],loans.map(r=>[
        r.id,reveal(bool(r.returned),n>0&&!r.returned),reveal(r.fee,n===2&&r.fee>=3),
        n===2?(rule(r)?reveal('Yes'):mute('No')):pending]));
    return pair(listing(sql.where,n===3?[0,3]:[2])+
      note(['Find loans still out with fees of at least 3. FALSE means the book is still out. Which rows pass both tests?',
        'First find FALSE. Loan 202 has a fee of 4. Why can it never pass the full test?',
        'AND needs both tests on the same row. The operator >= includes exactly 3. Which fields will be displayed?',
        'WHERE keeps only true conditions. The two fees are 6 and 3. Loan 201 is still out but its fee is too low.'][n])+
      load('where'),tag(n===3?'Predicted result':'Loan · Test each row')+plot);
  });

  lesson('filter','WHERE · AND and OR compared',steps('Predict'),(n,s)=>{
    const cut=Number(s.cut||3);
    const accept=(r,both)=>both?!r.returned&&r.fee>=cut:!r.returned||r.fee>=cut;
    const tested=loans.slice(0,n);
    const outcome=(i,pass)=>i<n?reveal(pass?'Keep':'Skip',n===i+1):pending;
    return bar(pick('cut',String(cut),{3:'3',4:'4',6:'6'},'Minimum fee'),
      note('AND needs both tests. OR needs at least one.'))+
      pair(listing('WHERE Returned = FALSE AND Fee >= '+cut),listing('WHERE Returned = FALSE OR Fee >= '+cut))+
      grid(['LoanID','Returned','Fee','Still out?','Fee ≥ '+cut+'?','AND','OR'],loans.map((r,i)=>[
        reveal(r.id,n===i+1),bool(r.returned),r.fee,i<n?(!r.returned?'Yes':'No'):pending,
        i<n?(r.fee>=cut?'Yes':'No'):pending,outcome(i,accept(r,true)),outcome(i,accept(r,false))]),'q8-tests')+
      bar(note('<b>AND</b> · '+names(tested.filter(r=>accept(r,true)))),
        note('<b>OR</b> · '+names(tested.filter(r=>accept(r,false)))))+
      ask(n<5?`Predict loan ${loans[n].id}. Test Returned = FALSE and Fee >= ${cut}.`:
        'Change the minimum fee. Can a returned loan survive the OR test?');
  });

  lesson('precedence','WHERE · parentheses and literal values',['Predict','Group IDs','Remove brackets'],n=>{
    const grouped=r=>(r.m===1||r.m===2)&&!r.returned;
    const loose=r=>r.m===1||(r.m===2&&!r.returned);
    return pair(
      tag('Only outstanding loans for members 1 or 2')+
      listing('WHERE (MemberID = 1 OR MemberID = 2)\n  AND Returned = FALSE',n===1?[0]:[])+
      tag('Without the parentheses')+
      listing('WHERE MemberID = 1\n   OR MemberID = 2 AND Returned = FALSE',n===2?[1]:[])+
      ask(['Which loans should qualify? Try both expressions on 202.',
        'The grouped IDs share one return test. What changes without the parentheses?',
        'AND binds first. Member 1 now passes even when 202 has been returned.'][n]),
      tag('Loan · Compare the two conditions')+
      grid(['LoanID','MemberID','Returned','With ( )','Without'],loans.map(r=>[
        reveal(r.id,n===2&&loose(r)!==grouped(r)),r.m,bool(r.returned),n?(grouped(r)?'Keep':'Skip'):pending,
        n===2?reveal(loose(r)?'Keep':'Skip',loose(r)!==grouped(r)):pending])))+
      note("Quote text such as TutorGroup = '8A'. Leave FALSE unquoted. Use IS NULL for a missing value.");
  });

  lesson('dates','WHERE · dates and inclusive ranges',['Predict','Check dates','Show output'],(n,s)=>{
    const strict=s.start==='after', from='2027-10-01', to='2027-10-31';
    const keep=r=>(strict?r.date>from:r.date>=from)&&r.date<=to;
    return bar(pick('start',s.start||'on',{on:'On or after',after:'After'},'1 October 2027'),
      note('Include the last day of October.'))+
      pair(listing(`SELECT LoanID FROM Loan\nWHERE BorrowDate ${strict?'>':'>='} DATE '${from}'\n  AND BorrowDate <= DATE '${to}'\nORDER BY LoanID;`,[1,2])+
        note(n===0?'The date format is year-month-day. What happens to a loan on the first day?':
          strict?'A strict > excludes 1 October. The upper bound still includes 31 October.':'Both bounds include equality. The loan on 1 October qualifies.')+
        (n===2?ask('Predicted LoanID · '+names(loans.filter(keep))):''),
        tag('Loan · Sorted by date for inspection')+
        grid(['LoanID','BorrowDate','In range?'],[...loans].sort((a,b)=>a.date.localeCompare(b.date)).map(r=>[
          r.id,reveal(r.date,n&&keep(r)),n?(keep(r)?'Yes':'No'):pending])))+
      note("Some papers use #DD/MM/YYYY#. Follow the question. PostgreSQL accepts DATE '2027-10-01'.");
  });

  // The sort is a paper trace. Every step moves one complete row into the result.
  const feeBar = fee => `<span class="q8-fee">${fee}<i style="--q8-fill:${fee/6*100}%" aria-hidden="true"></i></span>`;
  lesson('order','ORDER BY · descending and ascending',['Predict','First','Second','Third','Fourth','Fifth'],(n,s)=>{
    const value=s.fee||'3';
    const input=loans.map(r=>r.id===205?{...r,fee:value==='two'?2:Number(value)}:r);
    const sorted=[...input].sort(sortByFee);
    return bar(pick('fee',value,{3:'3 · original',4:'4 · tie',two:'2 · tie'},'Fee on 205'),
       note(value==='3'?'Starting loans':'Paper only · the library stays unchanged'))+
      listing('ORDER BY Fee DESC, LoanID ASC;')+
      pair(tag('Input · Loan')+grid(['ID','Fee'],input.map(r=>{
        const rank=sorted.indexOf(r);
        return [rank<n-1?mute(r.id):reveal(r.id,rank===n-1&&n>0),feeBar(r.fee)];
      })),tag('Sorted result')+grid(['ID','Fee'],sorted.map((r,i)=>i<n?
        [reveal(r.id,i===n-1),feeBar(r.fee)]:[pending,pending])),'q8-side')+
      ask(n<5?'DESC puts the largest remaining fee first. If fees tie, ASC picks the smaller ID. Which row comes next?':
        'Read the IDs in order. Try a tied fee on 205 and predict which row wins the tie.');
  });

  lesson('order-query','ORDER BY · choose the output fields',['Predict','Filter','Sort','Show IDs'],(n,s)=>{
    const direction=s.direction||'DESC';
    const sorted=loans.filter(r=>r.fee<=3).sort((a,b)=>direction==='DESC'?sortByFee(a,b):sortByFee(b,a));
    const original=loans.map(r=>[r.id,reveal(r.fee,n===1&&r.fee<=3)]);
    return bar(pick('direction',direction,{DESC:'DESC',ASC:'ASC'},'Fee order'),load('order','Load full sort'))+
      pair(tag('All loans · Two output fields')+listing(sql.order)+
        tag('Only loan IDs for fees up to 3')+
        listing(`SELECT LoanID FROM Loan\nWHERE Fee <= 3\nORDER BY Fee ${direction};`,[[0],[1],[2],[0]][n]),
        tag(['Loan · Starting rows','Fees at most 3','Working order','Predicted result'][n])+
        (n===3?grid(['LoanID'],sorted.map(r=>[r.id])):grid(['LoanID','Fee'],n===2?sorted.map(r=>[r.id,r.fee]):original))+
        ask(['Predict the second query. Which fees pass?', 'Sort the qualifying rows using Fee.',
          'Fee determined the order. Should it appear in the output?', 'Try the other direction. The stored rows do not move.'][n]))+
      note('A simple query can sort on a field it does not display. Without ORDER BY there is no guaranteed order.');
  });

  recap('select-summary','SELECT, FROM, WHERE and ORDER BY',
    pair(tag('Find the highest qualifying fees first')+
      listing('SELECT LoanID\nFROM Loan\nWHERE Fee >= 3\nORDER BY Fee DESC, LoanID ASC;')+
      note('List output fields after SELECT, separated by commas. FROM names the source. Use * for every field.')+
      note('WHERE keeps true rows. Use AND for both tests, OR for either. Group alternatives in parentheses.'),
      pair(tag('Loan')+grid(['LoanID','Fee'],loans.map(r=>[r.id,reveal(r.fee,r.fee>=3)])),
        tag('Result')+grid(['LoanID'],loans.filter(r=>r.fee>=3).sort(sortByFee).map(r=>[r.id])),'q8-side')+
      note('DESC puts larger fees first. ASC puts smaller IDs first in a tie. Only LoanID appears in the result.'))+
    ask("Use >= or <= to include the boundary. Quote text and codes such as '003'. Use IS NULL for missing data."));
  task('courier','Courier list',3,"Delivery(Ref, Zone, LoadKg, Sent) stores text zones and Boolean Sent. List only Ref for unsent deliveries in zone E or W, lightest first. If weights tie, use ascending Ref.",
    ['Select Ref from Delivery.','Group both quoted zone alternatives and require Sent = FALSE.','Sort by LoadKg then Ref, both ascending.'],
    code("SELECT Ref FROM Delivery\nWHERE (Zone = 'E' OR Zone = 'W')\n  AND Sent = FALSE\nORDER BY LoadKg ASC, Ref ASC;"));
  section('8.3 · Aggregates, groups and joins');
  const aggregateText='SELECT SUM(Fee) AS TotalFee,\n       COUNT(*) AS LoanCount,\n       AVG(Fee) AS MeanFee\nFROM Loan;';
  lesson('aggregates','SUM, COUNT and AVG',steps('Predict'),n=>{
    const fees=loans.slice(0,n).map(r=>r.fee), total=sum(fees);
    const working=loans.map((r,i)=>{
      const partial=sum(fees.slice(0,i+1));
      return [reveal(r.id,n===i+1),feeBar(r.fee),i<n?partial:pending,i<n?i+1:pending,
        i<n?partial+' ÷ '+(i+1)+' = '+(partial/(i+1)):pending];
    });
    return pair(tag('Working · One more loan each step')+
      grid(['LoanID','Fee','Sum','Count','Mean'],working,'q8-roll'),
      listing(aggregateText)+
      note('An aggregate summarises many rows. SUM adds the fees. COUNT(*) counts loans. AVG divides the total by the count of recorded fees.')+
      (n===5?tag('Predicted result · One row')+grid(['TotalFee','LoanCount','MeanFee'],[[total,n,total/n]]):
       ask(n===3?'Loan 204 has a fee of zero. What will change when it enters the mean?':
         n===4?'Zero counts as a recorded value. Add the last loan. How many rows will SQL return?':
         'Add the next fee and count its loan. Every fee here has a value.'))+
      load('aggregate'))+
      note('AS names a result column. The running figures show our calculation. SQL returns only the final summary.');
  });

  lesson('null-aggregate','COUNT(*) and COUNT(field)',['Predict','Task 1','Task 2','Task 3','Compare'],(n,s)=>{
    const alt=s.value==='zero';
    const values=[0,alt?0:null,6];
    const seen=values.slice(0,Math.min(n,3)).filter(v=>v!==null);
    return bar(pick('value',s.value||'missing',{missing:'NULL',zero:'0'},'Task 2'),
        note('Separate paper example · Task estimates in hours'))+
      pair(tag('Which values enter the mean?')+
        grid(['TaskID','Estimate','Count row?','Count value?'],values.map((v,i)=>[
          i+1,v===null?'<em>NULL</em>':v,i<n?'Yes':pending,i<n?reveal(v===null?'No':'Yes',n===i+1):pending]))+
        note('NULL means missing. A recorded zero is a value. COUNT(*) counts every row.')+
        ask(n<4?'Decide which estimates contribute to AVG. What is the denominator?':
          `Mean = (${seen.join(' + ')}) ÷ ${seen.length} = ${sum(seen)/seen.length} hours.`),
        listing('SELECT COUNT(*) AS Tasks,\n       COUNT(Estimate) AS Recorded,\n       AVG(Estimate) AS MeanHours\nFROM Task;',n===4?[2]:[0,1])+
        (n===4?grid(['Tasks','Recorded','MeanHours'],[[values.length,seen.length,sum(seen)/seen.length]]):
          note('COUNT(Estimate) counts every non-NULL estimate, including repeated values.'))+
        note('Compare with Loan, where all five fees are required.')+load('aggregate','Load library totals'));
  });

  const groupBy = (list,key) => {
    const groups=new Map();
    for(const row of list) {
      const value=key(row);
      if(!groups.has(value)) groups.set(value,[]);
      groups.get(value).push(row);
    }
    return Array.from(groups);
  };
  const byMember = list => groupBy(list,r=>r.m);
  const groupTotal = list => sum(list.map(r=>r.fee));
  lesson('groups','GROUP BY · one result per member',steps('Predict'),n=>{
    const groups=byMember(loans.slice(0,n));
    return listing('SELECT MemberID, COUNT(*), SUM(Fee) FROM Loan GROUP BY MemberID;')+
      pair(tag('Loan · Read in ID order')+grid(['LoanID','MemberID','Fee'],loans.map((r,i)=>
        [r.id,r.m,r.fee].map(v=>n>i+1?mute(v):reveal(v,n===i+1)))),
        tag('Working · Fees collected so far')+
        grid(['MemberID','Fees','Count','Sum'],groups.length?groups.map(([id,list])=>[
          reveal(id,id===loans[n-1].m),list.map(r=>reveal(r.fee,r===loans[n-1])).join(' + '),list.length,groupTotal(list)]):
          [[pending,pending,pending,pending]])+
        note('A group starts at the first loan for that ID. Further matches add to the same count and sum.'))+
      ask(n<5?`Which group receives the fee from loan ${loans[n].id}?`:
        'Member 3 has one loan with a zero fee. Member 4 has no loans, so no group exists for 4.');
  });

  lesson('group-query','GROUP BY · write the query',['Predict','Collect','Show output'],(n,s)=>{
    const key=s.key||'MemberID';
    const groups=key==='MemberID'?byMember(loans):groupBy([...loans].sort((a,b)=>Number(a.returned)-Number(b.returned)),r=>bool(r.returned));
    const text=`SELECT ${key},\n       COUNT(*) AS LoanCount,\n       SUM(Fee) AS TotalFee\nFROM Loan\nGROUP BY ${key}\nORDER BY ${key};`;
    return bar(pick('key',key,{MemberID:'MemberID',Returned:'Returned'},'Group by'),
       load('group','Load member query'),read(47,'s8-group-transfer','Try grouping by Returned'))+
      pair(listing(text,[[4],[1,2],[5]][n]),
        (n===0?tag('Loan · Predict the number of groups')+base():
          n===1?tag('Working · Each loan counted once')+
          grid([key,'Loan IDs','Fees'],groups.map(([k,list])=>[k,names(list),list.map(r=>r.fee).join(' + ')])):
          tag('Predicted result')+grid([key,'LoanCount','TotalFee'],groups.map(([k,list])=>[k,list.length,groupTotal(list)])))+
        (n?ask(n===1?'COUNT(*) gives the number of events. Which expression adds money?':'Compare the number of groups with the number of input loans.'):'')
      )+note('Use the ID to keep people with the same name separate. For a portable query showing both, group by ID and name.');
  });

  // All endpoints are the centres of fixed-height table rows, including a single header row.
  function connections(n) {
    const paths=loans.slice(0,n).map((r,i)=>{
      const y1=(Member.findIndex(m=>m[0]===r.m)+1.5)*100, y2=(i+1.5)*100;
      return `<path class="${i===n-1?'q8-now':''}" d="M0 ${y1} C50 ${y1} 50 ${y2} 100 ${y2}" vector-effect="non-scaling-stroke"/>`;
    });
    return `<svg viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>`;
  }
  lesson('join','INNER JOIN · match each loan',steps('Predict'),n=>{
    const active=loans[n-1];
    return listing('FROM Member INNER JOIN Loan ON Member.MemberID = Loan.MemberID',[0])+
      note('The keys facing each other are both MemberID. Match each loan to the member with the same value.')+
      `<div class="q8-links"><b>Member</b><b>Loan · Add the matched name</b>
        ${grid(['Name','ID'],Member.map(([id,name])=>[name,id].map(x=>reveal(x,active?.m===id))))}
        ${connections(n)}
        ${grid(['ID','LoanID','Name'],loans.map((r,i)=>[reveal(r.m,r===active),r.id,i<n?reveal(r.name,r===active):pending]))}
      </div>`+
      ask(n<5?`Which name belongs to loan ${loans[n].id}? Follow its member ID across the gap.`:
        'Ben matches two loans. Dara matches none. Each matching pair produces a row, so Dara is absent.');
  });

  const borrowerQuery = (returned='FALSE',sort='Loan.LoanID') =>
    `SELECT Member.MemberName, Loan.Fee\nFROM Member INNER JOIN Loan\n  ON Member.MemberID = Loan.MemberID\nWHERE Loan.Returned = ${returned}\nORDER BY ${sort};`;
  lesson('join-query','INNER JOIN · qualify a field name',['Read','Add WHERE','Show output'],(n,s)=>{
    const value=s.returned||'FALSE';
    const chosen=loans.filter(r=>bool(r.returned)===value);
    return bar(pick('returned',value,{FALSE:'Still out',TRUE:'Returned'},'Request'),load('join','Load all matches'),
       read(47,'s8-join-transfer','Try a join with a condition'))+
      pair(listing(n?borrowerQuery(value):sql.join,n?[0,3]:[2])+
        note('Both tables have MemberID. Qualify the field by writing the table name, a dot and the field name. ON compares the two keys.')+
        ask([`Now show each ${value==='FALSE'?'outstanding':'returned'} loan’s borrower and fee. Where should the condition go?`,
          'WHERE comes after ON and before ORDER BY. Which two fields belong in the result?',
          'A borrower can appear more than once. Each row represents one matching loan.'][n]),
        n===2?tag('Predicted result · In loan order')+grid(['MemberName','Fee'],chosen.map(r=>[r.name,r.fee])):
          n===1?tag('Working · Linked records')+grid(['LoanID','Name','Fee','Returned'],loans.map(r=>[
            r.id,r.name,r.fee,reveal(bool(r.returned),chosen.includes(r))])):
            tag('First query · All matches')+grid(['MemberName','LoanID'],loans.map(r=>[r.name,r.id])));
  });

  lesson('join-count','INNER JOIN with GROUP BY',['Predict','Match books','Count copies'],(n,s)=>{
    const key=s.by||'category';
    const fields={category:'Book.Category',book:'Book.BookID, Book.Title',title:'Book.Title'}[key];
    const matched=Copy.map(([copy,id])=>{
      const [,title,category]=Book.find(b=>b[0]===id);
      return {copy,id,title,category,book:id};
    });
    const counts=groupBy(matched,r=>r[key]).sort(([a],[b])=>a>b?1:a<b?-1:0);
    return bar(pick('by',key,{category:'Category',book:'Book ID and title',title:'Title'},'One row per'))+
      pair(listing(`SELECT ${fields},\n       COUNT(Copy.CopyID) AS Copies\nFROM Book INNER JOIN Copy\n  ON Book.BookID = Copy.BookID\nGROUP BY ${fields}\nORDER BY ${fields};`,[[3],[4],[1]][n])+
        note('Count copies using matching IDs. Adding the ID numbers would not measure stock.'),
        n===0?tag('Source records · Match BookID')+
          pair(grid(['BookID','Title','Category'],Book),grid(['CopyID','BookID'],Copy.map(r=>r.slice(0,2))),'q8-source'):
        n===1?tag('Working · One row per copy')+
          grid(['CopyID','BookID','Title','Category'],matched.map(r=>[r.copy,reveal(r.id,key==='book'),reveal(r.title,key==='title'),reveal(r.category,key==='category')])):
          tag('Predicted result')+
          grid(key==='book'?['BookID','Title','Copies']:[key==='title'?'Title':'Category','Copies'],
            counts.map(([k,list])=>key==='book'?[k,list[0].title,list.length]:[k,list.length])))+
      ask(n<2?'Which two copies belong to Atlas? Which two books share a category?':
        'Orbit and River share a category. Grouping by title also merges distinct books if their titles coincide.');
  });

  function combinedSQL(returned) {
    return sql.combined.replace('FROM Member INNER JOIN Loan ON','FROM Member INNER JOIN Loan\n  ON')
      .replace(' SUM(Loan.Fee) AS TotalFee','\n       SUM(Loan.Fee) AS TotalFee')
      .replace('FALSE',returned).replace(' DESC, Member.MemberID;', ' DESC,\n         Member.MemberID ASC;');
  }
  lesson('combined','A two-table SQL script',['Plan','Link records','Group','Order'],n=>{
    const lines=combinedSQL('FALSE').split('\n');
    return bar(load('combined','Load the query'),dataLink(),
      note('Use the starting library. Predict before you run the query.'))+
      pair((n===0?tag('Request · Loans still out')+
        note('List each borrower’s ID and name, number of outstanding loans and total fee. Put the largest total first. Break ties by smaller member ID.')+
        ask('Which fields come from Member? Which key links it to Loan?'):
        listing(lines.slice(0,[0,5,7,9][n]).join('\n')+(n<3?'\n…':''),[[],[3,4],[5,6],[7,8]][n])),
        tag('Loan · Five starting records')+base()+
        note(['Member has MemberID, MemberName, SchoolEmail, TutorGroup and Active.','This draft links the records. Which rows must be excluded before counting?',
          'Each remaining borrower gets one group. How can you put the largest total first?',
          'Trace the logical steps next. The database engine can choose a different physical plan.'][n]));
  });

  lesson('combine-trace','JOIN, WHERE, GROUP BY and ORDER BY',
    ['Start','Join','Filter','Group','Calculate','Sort'],(n,s)=>{
      const tie=s.data==='tie', value=s.returned||'FALSE';
      const input=tie?loans.map(r=>({...r,fee:r.id===201?9:r.id===204?4:r.fee})):loans;
      const chosen=input.filter(r=>bool(r.returned)===value);
      const grouped=byMember(chosen);
      // Start a tie in reverse ID order so the second sort key has an observable effect.
      if(tie) grouped.reverse();
      const totals=grouped.map(([id,list])=>[id,list[0].name,list.length,groupTotal(list)]);
      if(n===5) totals.sort((a,b)=>b[3]-a[3]||a[0]-b[0]);
      const labels=['Loan','Matched records','Qualifying records','Groups','Totals before sorting','Predicted result'];
      const plot=n===0?grid(baseHeads,input.map(r=>[r.id,r.m,reveal(r.fee,tie&&(r.id===201||r.id===204)),bool(r.returned)])):
        n<=2?grid(['LoanID','MemberID','Name','Fee','Returned'],(n===1?input:chosen).map(r=>[
          r.id,r.m,reveal(r.name,n===1),r.fee,reveal(bool(r.returned),n===2)]),'q8-five'):
        n===3?grid(['MemberID','Name','Fees'],grouped.map(([id,list])=>[id,list[0].name,list.map(r=>r.fee).join(' + ')])):
          grid(['MemberID','MemberName','LoanCount','TotalFee'],totals);
      return bar(pick('returned',value,{FALSE:'FALSE',TRUE:'TRUE'},'Returned'),
          pick('data',s.data||'original',{original:'Starting loans',tie:'Equal totals'},'Data'))+
        pair(listing(combinedSQL(value),[[3],[3,4],[5],[6],[0,1,2],[7,8]][n]),
          tag(labels[n])+plot+
          ask([tie?'Paper only. Fees on 201 and 204 are now 9 and 4. Which names match?':'Which Member row supplies each name?',
            'Which loans pass the return test?', 'Collect fees under the same member ID and name.',
            'Count the loans and add their fees. A fee of zero still counts.',
            'Sort by total first. If totals tie, which ID comes first?',
            tie?'Equal totals. The smaller ID comes first. The library has not changed.':'The highest total comes first. Try equal totals to test the second key.'][n]));
    });

  lesson('comma','Two-table queries · read comma notation',['Predict','Match IDs','Filter','Omit link'],(n,s)=>{
    const group=s.group||'8A';
    const join=`SELECT Loan.LoanID\nFROM Member INNER JOIN Loan\n  ON Member.MemberID = Loan.MemberID\nWHERE Member.TutorGroup = '${group}';`;
    const comma=`SELECT Loan.LoanID\nFROM Member, Loan\nWHERE ${n===3?'':'Member.MemberID = Loan.MemberID\n  AND '}Member.TutorGroup = '${group}';`;
    const pairs=Member.map(([id,name,,g])=>[name+' · '+id+' · '+g,...loans.map(r=>{
      const match=r.m===id;
      if(!n) return pending;
      const keep=n===1?match:g===group&&(n===3||match);
      return !keep?mute('·'):match?reveal('✓'):'<strong class="q8-wrong">×</strong>';
    })]);
    return bar(pick('group',group,{'8A':'8A','8B':'8B'},'Tutor group'),
      note('Read each loan ID above its member ID. A tick marks a matching pair.'))+
      pair(listing(join,[n===1?2:3])+listing(comma,n===3?[2]:[n===1?2:3]),
        tag('Member × Loan · Possible pairs')+
        grid(['Name · ID · Group',...loans.map(r=>r.id+'<br>'+r.m)],pairs,'q8-matrix')+
        ask(['Which member ID matches each column?', 'Only equal IDs match. Which members are in the selected group?',
          'Both forms give loans '+names(loans.filter(r=>r.group===group))+'. What if the comma query loses its ID test?',
          'Without the link, each selected member pairs with every loan. Crosses show unrelated pairs. The comma query returns 10 rows.'][n]));
  });

  lesson('correct','Correct a given SQL statement',['Inspect','Fields','Link','Condition','Order'],n=>{
    const draft=`SELECT Member.MemberName, Loan.${n?'Fee':'LoanID'}\nFROM Member INNER JOIN Loan\n  ON Member.MemberID = Loan.${n>=2?'MemberID':'LoanID'}\nWHERE Loan.Returned = ${n>=3?'FALSE':'TRUE'}\nORDER BY Loan.Fee ${n===4?'DESC':'ASC'};`;
    const results=loans.filter(r=>Member.some(m=>m[0]===(n>=2?r.m:r.id))&&r.returned===(n<3))
      .sort((a,b)=>n===4?sortByFee(a,b):sortByFee(b,a));
    return ask('List each outstanding borrower’s name and fee, highest fee first. Find four faults.')+
      pair(listing(draft,n?[[0],[0],[2],[3],[4]][n]:[])+
        note(['A valid statement can answer the wrong question. Check the two output fields first.',
          'Fee replaces LoanID in SELECT. Can member IDs 1 to 4 match loan IDs 201 to 205?',
          'The equality now matches borrower IDs. Are these loans still out?',
          'FALSE finds outstanding loans. Which fee should come first?',
          'DESC puts 6 first. Read both Ben rows. They are separate loans.'][n]),
        tag('Predicted output · Current draft')+
        grid(['MemberName',n?'Fee':'LoanID'],!n?[[pending,pending]]:results.map(r=>[r.name,r.fee]))+
        (n===1?note('0 rows · No matching IDs'):'')+
        (n===0?note('Member has IDs 1 to 4. Loan has IDs 201 to 205. Each Loan also stores a MemberID.'):
          n>=2?note('Returned = TRUE means the book is back.'):''))+
      (n===4?load('join','Load the base join to edit'):'');
  });

  recap('aggregate-summary','SUM, COUNT, AVG and GROUP BY',
    pair(tag('Paper example · Group the estimates')+
      listing('SELECT Team, COUNT(*) AS Tasks,\n       COUNT(Hours) AS Recorded,\n       SUM(Hours) AS Total,\n       AVG(Hours) AS Mean\nFROM Job\nGROUP BY Team\nORDER BY Team;')+
      note('WHERE filters input before GROUP BY. Each group produces one result. AS names a result column.')+
      note('COUNT(*) counts rows. COUNT(Hours) includes repeated values and zero but skips NULL.'),
      tag('Job · Hours recorded per task')+
      grid(['Team','Hours'],[['Red',0],['Red',12],['Red','NULL'],['Blue',2],['Blue',2]])+
      tag('Result · Ordered by team')+
      grid(['Team','Tasks','Recorded','Total','Mean'],[['Blue',2,2,4,2],['Red',3,2,12,6]]))+
    ask('SUM adds recorded values. AVG divides by their count. Count event IDs to find how many events occurred.'));

  recap('join-summary','Two-table queries and SQL correction',
    pair(tag('Qualified fields · Link the two MemberID values')+
      listing("SELECT Loan.LoanID\nFROM Member INNER JOIN Loan\n  ON Member.MemberID = Loan.MemberID\nWHERE Member.TutorGroup = '8A';")+
      tag('Equivalent FROM and WHERE clauses')+
      listing("FROM Member, Loan\nWHERE Member.MemberID = Loan.MemberID\n  AND Member.TutorGroup = '8A'"),
      tag('Each matching pair contributes one row')+
      grid(['MemberID','Group','Matching loans','Kept'],Member.map(([id,,,group])=>{
        const list=loans.filter(r=>r.m===id);
        return [id,group,names(list),group==='8A'?list.length:0];
      }))+
      note('INNER JOIN excludes unmatched records. AND requires both conditions. OR accepts either. Quote text and follow the given date format.'))+
    note('To correct a query, replace the faulty expression. Check the requested fields, links, tests, grouping, counts, aliases and sort direction.')+
    note("A paper may use &quot;text&quot; or #31/10/2027#. In PostgreSQL use 'text' or DATE '2027-10-31'."));
  task('rainfall','Rainfall observations',4,'Rain(Station, Depth) contains (A, 0), (A, 6), (A, NULL) and (B, 9). Write SQL to return each station, its number of recorded depths and its mean recorded depth, ordered by Station. Give the two result rows.',
    ['SELECT Station, COUNT(Depth) and AVG(Depth) from Rain.','Group by Station.','Order by Station.','Both rows use only recorded depths, including zero.'],
    code('SELECT Station, COUNT(Depth), AVG(Depth)\nFROM Rain\nGROUP BY Station\nORDER BY Station;')+'A · 2 · 3 and B · 1 · 9. The missing reading contributes to neither calculation.');
  section('8.3 · Data maintenance');
  const afterReturn=loans.map(r=>r.id===203?{...r,fee:0,returned:true}:r);
  const elena=[5,'Elena','elena@school.example','8B','TRUE'];
  lesson('sequence','Data maintenance · one continuous exercise',['Inspect','Check','Prepare'],n=>{
    const members=grid(['ID','Name','SchoolEmail'],memberRows.map(r=>r.slice(0,3)));
    const start=grid(baseHeads,loans.map(r=>baseRow(r).map(v=>reveal(v,n>0&&[203,204].includes(r.id)))));
    return bar(lab('data','Inspect members','','member'),lab('data','Inspect Loan','','loan'),lab('backup','Back up before editing'))+
      pair(tag('Member · Four starting rows')+members,tag('Loan · Five starting rows')+start)+
      ask(['Can the desk add member 5 with elena@school.example, return loan 203 and remove loan 204?',
        'ID 5 and the email are unused. Loan 203 is still out with a fee of 6. Loan 204 exists and is already back.',
        'Use one connection. Run INSERT, UPDATE and DELETE once each, in order. Do not restore between steps.'][n])+
      note(['Connect as Administrator in librarybuild, or Librarian or Administrator in schoollibrary. Check Data first.',
        'If your rows differ, use another populated practice database or predict from your actual records.',
        'Back up first. Loading an example fills the editor. Only Run SQL changes the records.'][n]);
  });

  lesson('insert','INSERT INTO · register Elena',['Predict','Add row','Try again'],(n,s)=>{
    const email=s.repeat==='email';
    const attempt=email&&n===2?sql.insert.replace('VALUES (5','VALUES (6'):sql.insert;
    const members=n?[...memberRows,elena.map(v=>reveal(v))]:memberRows;
    return bar(pick('repeat',s.repeat||'same',{same:'Same row',email:'New ID, same email'},'Second attempt'),
       load('insert','Load original INSERT'))+
      listing(attempt,[n===2&&email?1:0])+
      tag(`Member · ${members.length} rows    /    Loan · 5 rows`)+
      grid(memberHeads,members,'q8-members')+
      ask(['Match the five values to the five named fields. Does a new member automatically get a loan?',
        'Elena has a member record and no loan. What happens if the desk submits the second request?',
        email?'Rejected. ID 6 is free, but SchoolEmail must be unique. The five records stay as they were.':
          'Rejected. ID 5 already exists. A repeated INSERT cannot edit Elena. Her email must also be unique.'][n])+
      (n===0?note('Without a column list, supply all values in the table’s declared order. The named fields here also work if you added Note.'):'');
  });

  // Alternative targets operate on a fresh copy of this step's records, never on the workbench.
  function change(n,s,remove) {
    const input=remove?afterReturn:loans;
    const target=s.scope||'one';
    const key=remove?204:203;
    const conditions={one:'LoanID = '+key,broad:remove?'Returned = TRUE':'MemberID = 2',
      missing:'LoanID = 299',all:''};
    const qualifies=r=>({one:r.id===key,broad:remove?r.returned:r.m===2,missing:r.id===299,all:true})[target];
    const selected=input.filter(qualifies);
    const condition=conditions[target]?'WHERE '+conditions[target]:'';
    const statement=remove?'DELETE FROM Loan':'UPDATE Loan\nSET Returned = TRUE, Fee = 0';
    const after=remove?input.filter(r=>!qualifies(r)):input.map(r=>qualifies(r)?{...r,fee:0,returned:true}:r);
    const keyword=remove?'DELETE':'UPDATE';
    const aim=remove?'Remove only loan 204. Keep Chen and the copy.':'Return only loan 203. Set its fee to zero and retain the loan history.';
    const before=grid(baseHeads,input.map(r=>baseRow(r).map(v=>reveal(v,n>0&&qualifies(r)))));
    const changed=grid(baseHeads,after.map(r=>baseRow(r).map((v,i)=>reveal(v,qualifies(r)&&i>1))));
    const right=n===0?
      listing('SELECT LoanID FROM Loan'+(condition?'\n'+condition:'')+';')+
      note('Preview the target with SELECT using the same condition. Which loan IDs will qualify?'):
      n===1?tag('Preview · '+selected.length+' matches')+
        note('Loan IDs · '+names(selected))+
        note(target==='all'?'With no WHERE every row qualifies. This comparison stays on paper.':
          target==='missing'?'A condition can match no rows. What would the command change?':
          target==='broad'?(remove?'The earlier UPDATE made 203 a returned loan too.':'Ben has two loans. The member ID selects both.'):
          remove?'This removes a borrowing event. What should remain in Member and Copy?':
            'One SET clause assigns both values. Predict the new fee and return flag.'):
      tag('After · '+after.length+' loans, 5 members')+changed+(after.length?'':note('0 rows · Loan still exists.'));
    const instruction=n<2?aim:target==='missing'?'No match. The statement affects zero rows.':
      remove?'DELETE removes matching loan rows. The Loan table, member records and physical copies remain.':
      `UPDATE targets ${selected.length} ${selected.length===1?'row':'rows'}. The table still has five loans.${target==='one'?' Loan 205 is untouched.':''}`;
    return bar(pick('scope',target,{one:String(key),broad:remove?'Returned':'Ben',missing:'299',all:'No WHERE'},'Target'),
       target==='one'?load(remove?'delete':'update','Load '+keyword):note('Paper variation · starting records unchanged'))+
      pair(tag(remove?'Before · After returning 203':'Before · After adding Elena')+before,
        right)+
      pair(listing(statement+(condition?'\n'+condition:'')+';',condition&&n===1?[remove?1:2]:[]),
        ask(instruction)+(target!=='one'?note('The next exercise assumes only the requested change.'):''));
  }
  lesson('update','UPDATE · return one loan',['Preview','Find rows','Apply SET'],(n,s)=>change(n,s,false));
  lesson('delete','DELETE FROM · remove an event',['Preview','Find rows','Delete'],(n,s)=>change(n,s,true));

  recap('maintenance-summary','INSERT INTO, UPDATE and DELETE FROM',
    note('Start with an empty Tag table. Used defaults to FALSE. Read down in order and track the same text code.')+
    `<div class="q8-history">
      ${pair(listing("INSERT INTO Tag (Code, Qty)\nVALUES ('002', 4);"),grid(['Code','Qty','Used'],[['002',4,'FALSE']]))}
      ${pair(listing("UPDATE Tag SET Qty = 2, Used = TRUE\nWHERE Code = '002';"),grid(['Code','Qty','Used'],[['002',reveal(2),reveal('TRUE')]]))}
      ${pair(listing("DELETE FROM Tag\nWHERE Used = TRUE;"),grid(['Code','Qty','Used'],[])+note('0 rows · The table remains.'))}
    </div>`+
    note('INSERT adds a record. Match values to fields in order. UPDATE changes values in one SET list. DELETE removes matching rows.')+
    ask('Preview the same WHERE with SELECT. No match affects zero rows. Omitting WHERE targets every row, subject to constraints.'));
  task('stocktake','Studio stock',4,"Paint(Code, Tins, Reserved) starts with ('01', 4, TRUE) and ('02', 2, FALSE). Increase the tin count for '02' to 5 and reserve it in one statement. Then remove only unreserved rows. Give the final records.",
    ['UPDATE Paint and set both values.','Use the quoted key to limit the change.','DELETE FROM Paint with the correct Boolean condition.','Apply the statements in order. Both rows remain.'],
    code("UPDATE Paint SET Tins = 5, Reserved = TRUE\nWHERE Code = '02';\nDELETE FROM Paint WHERE Reserved = FALSE;")+"('01', 4, TRUE) and ('02', 5, TRUE). The second statement finds no unreserved rows.");
  section('8.3 · DDL and DML checkpoint');
  checkpoint('sql');
  lesson('review','Databases · independent review',['Revisit','Check loan','Check SQL'],n=>{
    const open=loans.find(r=>r.name==='Asha'&&!r.returned);
    const copy=Copy.find(r=>r[0]===open.copy);
    const book=Book.find(r=>r[0]===copy[1]);
    const practice=[
      [42,'Files, records and keys'],[43,'E–R and normalisation'],[44,'Definitions, constraints and rights'],
      [45,'DDL and DML'],[46,'Create and alter'],[47,'Query and maintain']
    ].map(([lesson,label])=>read(lesson,'practice','0'+lesson+' · '+label)).join('');
    return note('Return to the starting library on paper. Trace Asha’s open loan. Why is it valid? Write a two-table query for each outstanding borrower and fee.')+
      pair(n===2?listing(borrowerQuery())+note('Expect Asha 2, Ben 6 and Ben 3.'):
        tag('Loan · Member 1 is Asha · Copy 101 is Atlas')+grid(['LoanID','MemberID','CopyID','Fee','Returned'],loans.map(r=>
          [r.id,r.m,r.copy,r.fee,bool(r.returned)].map(v=>reveal(v,n&&r===open))))+
        (n===1?note(`Loan ${open.id} has a unique ID, an existing member and copy ${copy[0]} of ${book[1]}. Its fee is non-negative and FALSE means still out.`):''),
        tag('Practice · 8.1 to 8.3')+`<nav class="q8-review">${practice}</nav>`+
        read(47,'s8-join-transfer','Check your query in the worked library example')+
        tag('Optional past papers')+
        `<nav class="q8-papers"><a href="#paper-e057">Daily quiz</a><a href="#paper-e8d02">Work experience</a>
        <a href="#paper-e065b">Staff records</a><a href="#paper-e8n05">Product entry</a></nav>`);
  });
  section('Extension · Database design and SQL');
  checkpoint('extensions');
})();
