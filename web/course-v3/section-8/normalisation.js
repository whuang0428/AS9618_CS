(() => {
  'use strict';
  const {section,walk,pick,summary,task,lead,prompt,table,split,hit,read,checkpoint,
    order1NF:lines, orderRelations:rel} = S8;
  const orders=rel.SalesOrder2NF.rows;
  const key=name=>'<u>'+name+'</u>';
  const heads=[key('Order'), 'Cust.','Name',key('Product'),'Item','Price','Qty'];
  const names={Product:[key('Product'),'Item','Price'],OrderLine:[key('Order'),key('Product'),'Qty'],
    SalesOrder2NF:[key('Order'),'Cust.','Name'], SalesOrder:[key('Order'),'Cust.'], Customer:[key('Cust.'),'Name']};
  const title=(name,html)=>'<section class="ord"><h2>'+name+'</h2>'+html+'</section>';
  const label=(trace,body)=>'<p class="ord-note"><strong>'+trace+'</strong> '+body+'</p>';
  const trace=(label,items)=>'<div class="ord-trace" aria-label="'+label+'">'+items.join('')+'</div>';
  const band=(children,cls='')=>'<div class="ord-band '+cls+'">'+children.join('')+'</div>';
  const mark=(row,when)=>row.map(x=>hit(x,when));
  const group=(name,items)=>title(name,table(items[0],items.slice(1),'ord-data'));
  function relation(id,active=()=>false,rows=rel[id].rows) {
    return group(id.replace('2NF',''),[names[id],...rows.map((r,i)=>mark(r,active(r,i)))]);
  }
  function allRows(active=()=>false,done=3,rows=lines){
    return table(heads,rows.map((r,i)=>r.map((x,j)=>i<done? hit(x,active(i,j)):'·')),'ord-data ord-full');
  }
  function list(focus=-1, selected=orders) {
    return table(['Order','Cust.','Name','Items · ID, item, price (£), quantity'],selected.map(row=>[...row,
      lines.map((r,i)=>r[0]===row[0]?'<span class="ord-item">'+hit(r.slice(3).join(' · '),focus===i)+'</span>':'').join('')
    ]),'ord-data ord-list');
  }
  const lineOptions={'0':'501 · P1','1':'501 · P2','2':'502 · P1'};
  const orderFor=id=>rel.SalesOrder.rows.find(r=>r[0]===id)[1];
  const productFor=id=>rel.Product.rows.find(r=>r[0]===id);
  const customerFor=id=>rel.Customer.rows.find(r=>r[0]===id)[1];
  function invoice(id,focus) {
    const items=lines.filter(r=>r[0]===id);
    return `<figure class="invoice"><figcaption><span>Library supplies</span> № ${id}</figcaption>
      <p>Account C7 &nbsp; / &nbsp; Amina</p>
      ${items.map(r=>`<div><b>${r[3]}</b> ${r[4]}<span>${hit(r[6],focus)} × £${r[5]}</span></div>`).join('')}
      <footer>Total <b>£${items.reduce((sum,r)=>sum+r[6]*r[5],0)}</b></footer></figure>`;
  }
  section('8.1 · Normalisation to 3NF');
  walk('first-nf','Normalisation · repeating groups',['Read','Locate items','Inspect cell'],(n,s)=>{
    const id=Number(s.order||501);
    return lead('Amina orders library supplies. Each order has one customer. A product appears at most once per order and has one current price.')+
      '<div class="ord-source">'+invoice(id,n===2)+'<div>'+
      pick('order',id,{501:'501',502:'502'},'Receipt')+
      title('Unnormalised form (UNF) · one row per order',list(n? (id===501?1:2):-1))+
      [prompt(id===501?'Find the pad. Where is its quantity stored?':'Find the pen. Compare its quantity with the pen on order 501.'),
       prompt('Can we change just this quantity without opening the list?'),
       label('Repeating group.', 'One Items cell can hold several sets of four facts. How many rows will we need if we store one item per row?')][n]+
      '</div></div>';
  });
  walk('atomic','First normal form (1NF) · one row per item',['Inspect','Copy pen','Copy pad','Next order'],n=>{
    const i=Math.min(n,2);
    return title('Source · an item list inside one field',list(n<3?i:-1))+
      title('OrderLine · '+n+' of 3 items recorded',allRows((r,c)=>r===n-1&&(c===0||c===3||c===6),n))+
      [prompt('Copy the highlighted item. Which order and customer go with the first pen?'),
       prompt('The pad shares the same order. Which fields will you copy unchanged?'),
       prompt('The next item is a pen too. Should it share the first row?'),
       label('1NF.', 'Each field holds one atomic value. Each row records one product on one order. The two underlined IDs together identify it.')][n];
  });
  walk('dependency','Functional dependency · can one value fix another?',['Choose','Test order','Test product','Test pair'],(n,s)=>{
    const price=s.fact==='price',col=price?5:6,field=price?'Price':'Qty';
    return lead('A → B means one value of A always determines one value of B. Test the three possible determinants for '+field+'.')+
      pick('fact',price?'price':'qty',{qty:'Quantity',price:'Unit price'},'Test')+
      allRows((i,j)=>j===col||n===1&&j===0&&i!==2||n===2&&j===3&&i!==1||n===3&&(j===0||j===3))+
      trace('Dependency tests',[
        ['Order 501',[0,1]],['Product P1',[0,2]],['501 + P1',[0]]
      ].map(([k,indexes],i)=>{
        const values=indexes.map(i=>lines[i][col]);
        const v=i<n?values.join(', '):'…';
        return `<div><b>${k}</b> <span>${field} = ${v}</span><strong>${i>=n?'':new Set(values).size>1?'Different values':price&&i===1?'One current price':i===2?'One line':''}</strong></div>`;
      }))+
      (n===3?label(price?'P1 fixes the price.':'Both IDs are needed.',price?'The one-price rule makes the order ID unnecessary. A sample alone cannot prove this rule.':'Neither ID alone fixes Qty. One counterexample disproves a proposed dependency.'):
       prompt(['Which repeated values could disprove a dependency?','Now compare P1 on two orders.','What changes if you use both IDs?'][n]));
  });
  walk('second-nf','Second normal form (2NF) · remove partial dependencies',['Inspect','Extract products','Extract orders','Keep quantity'],n=>{
    const focus=[[0,3],[3,4,5],[0,1,2],[0,3,6]][n];
    return title('1NF · underlined fields form the key',allRows((i,j)=>focus.includes(j)))+
      (n?band([n>=1?relation('Product',()=>n===1):'',n>=2?relation('SalesOrder2NF',()=>n===2):'',n>=3?relation('OrderLine',()=>true):''].filter(Boolean)):'')+
      [prompt('A non-key attribute belongs to no candidate key. Which non-key facts need only Product ID?'),
       label('Product ID → Item, Price.','These depend on part of the composite key. Keep just one product record for P1.'),
       label('Order ID → Customer ID, Name.','Extract one row per order. Does P1 alone determine Qty?'),
       label('Order ID + Product ID → Qty.','The quantity stays with the whole pair. Every table is now in 2NF. Why does Amina still appear twice?')][n];
  });
  function threeTables(idx,n) {
    const [o,p]=rel.OrderLine.rows[idx];
    return band([relation('SalesOrder2NF',r=>n>=1&&r[0]===o),relation('OrderLine',(_,i)=>i===idx),
      relation('Product',r=>n>=2&&r[0]===p)],'ord-match');
  }
  walk('split-2nf','Second normal form · follow the foreign keys',['Select','Match order','Match product'],(n,s)=>{
    const i=+(s.line||2),[o,p,q]=rel.OrderLine.rows[i],product=productFor(p);
    return pick('line',i,lineOptions,'OrderLine')+
      lead('The two underlined IDs in OrderLine are foreign keys. They also form its composite primary key.')+
      threeTables(i,n)+
      [prompt('Find the order ID in the left table. Who placed this order?'),
       prompt('Order '+o+' belongs to '+customerFor(orderFor(o))+'. Which record gives the item and price?'),
       label('Order '+o+'.',customerFor(orderFor(o))+' ordered '+q+' × '+product[1]+' at £'+product[2]+' each. The line costs £'+q*product[2]+'.')][n]+
      read(43,'s8-2nf-case','Inspect the seven original fields');
  });
  walk('third-nf','Third normal form (3NF) · transitive dependency',['Locate','Follow C7','Separate name','Link orders'],n=>
    lead('The customer has one current name, even if she places several orders.')+
    band([title('SalesOrder · 2NF',table(names.SalesOrder2NF,orders.map(r=>r.map((v,i)=>hit(v,n>0&&i>0))),'ord-data')),
      n>=2?relation('Customer',()=>true):'',
      n===3?relation('SalesOrder',()=>true):''].filter(Boolean))+
    '<div class="ord-dep">'+['Order ID','Customer ID','Name'].map((x,i)=>'<span>'+hit(x,n>0&&i===1)+'</span>').join('<i>→</i>')+'</div>'+
    [prompt('Order 501 and order 502 both store Amina. Which field fixes her name directly?'),
     label('Transitive dependency.','A non-key field, Customer ID, determines another non-key field, Name. The key determines Name indirectly.'),
     prompt('Store C7 and Amina once in Customer. What must both orders keep?'),
     label('3NF.','Keep C7 as a foreign key in both orders. Remove Name from SalesOrder. Product and OrderLine stay unchanged.')][n]);
  walk('nf-journey','Normalisation · UNF to 3NF',['UNF','1NF','2NF','3NF'],(n,s)=>{
    const stages=['UNF','1NF','2NF','3NF'];
    const all=s.view==='all';
    const names=['A list of items','One item per row','Use the whole key','Keep one name'];
    const select=pick('view',all?'all':'pair',{pair:'Order 501',all:'Whole journey'},'View',null);
    const shown=[
      [ 'P1 and P2 in the same Items cell', 'On order 501'],
      [ '501, P1, 3 and 501, P2, 1 on two rows', 'On each line'],
      [ 'OrderLine (501, P1, 3) · Product (P1, Pen, 2)', 'SalesOrder (501, C7, Amina)'],
      [ 'Product and OrderLine stay unchanged','SalesOrder (501, C7) · Customer (C7, Amina)']
    ];
    const details=[
      ()=>list(0,[orders[0]]),
      ()=>allRows((i,j)=>j===0||j===3,2,lines.slice(0,2)),
      ()=>band([relation('SalesOrder2NF',()=>true,[orders[0]]),relation('OrderLine',r=>r[1]==='P1',rel.OrderLine.rows.slice(0,2)),relation('Product',r=>r[0]==='P1')]),
      ()=>band([relation('SalesOrder',()=>true,[rel.SalesOrder.rows[0]]),relation('Customer',()=>true)])];
    return select+(all?table(['Stage','Follow the pen','Where is Amina?'],shown.map((r,i)=>mark([stages[i],...r],n===i)),'ord-data'):
       stages.map((stage,i)=>i<=n && i>=n-1?title(stage+' · '+names[i],details[i]()):'').join(''))+
      [prompt('How many item rows will order 501 need?'),
       prompt('Which fields depend on P1 alone?'),
       prompt('The pen’s price and quantity now live in different tables. Why is the name still repeated across orders?'),
       label('Only the customer data changed in this step.','Both orders still refer to C7. The order lines and products remain as in 2NF.')][n];
  });
  walk('name-change','3NF · how many names must change?',['Read','Edit once','Read 501','Read 502'],(n,s)=>{
    const target=+(s.edit||501),name='Amina Khan';
    const copy=o=>n&&o===target?name:'Amina';
    const shared=n?name:'Amina';
    return lead('C7 now uses the name Amina Khan. Make one edit in each design, then check what each order displays.')+
      pick('edit',target,{501:'501',502:'502'},'Edit this order in 2NF')+
      split(group('2NF · SalesOrder',[[key('Order'),'Cust.','Stored name'],...orders.map(([o,c])=>[o,c,hit(copy(o),o===target&&n)])]),
        group('3NF · Customer',[[key('Cust.'),'Stored name'],['C7',hit(shared,!!n)]])+
        '<p class="ord-link">SalesOrder &nbsp; (501, C7) &nbsp; (502, C7)</p>')+
      title('Read back from the two designs',table(['Order','2NF · read from order','3NF · look up C7'],[501,502].map((o,i)=>
        [o,n>i+1?hit(copy(o),o!==target):'—',n>i+1?shared:'—']),'ord-data'))+
      (n===3?label('One old name remains in 2NF.','In 3NF, both orders look up the same customer row.'):prompt(['Which design needs a second edit?','Predict what order 501 will show.','Now predict the name on 502.'][n]));
  });
  walk('rebuild','Reconstruct the original order lines',['Select','Find customer','Find product','Rebuild all'],(n,s)=>{
    const i=+(s.row||0),[o,p,q]=rel.OrderLine.rows[i],cid=orderFor(o);
    const restored=rel.OrderLine.rows.map(([order,product,qty])=>{
      const id=orderFor(order);
      return [order,id,customerFor(id),...productFor(product),qty];
    });
    return pick('row',i,lineOptions,'Start from OrderLine')+
      band([relation('SalesOrder',r=>n>0&&r[0]===o),relation('Customer',r=>n>0&&r[0]===cid),
        relation('Product',r=>n>1&&r[0]===p)])+
      title('Reconstructed rows · original customer name',table(heads,restored.map((r,j)=>r.map((x,k)=>{
        if(n===3)return hit(x,i===j);
        if(i!==j)return '·';
        return [0,3,6].includes(k)||n>=(k<3?1:2)?hit(x,[0,3,6].includes(k)):'—';
      })),'ord-data ord-full'))+
      [prompt('OrderLine stores ('+o+', '+p+', '+q+'). Follow the order number to a customer, then to a name.'),
       prompt(o+' gives '+cid+'. Which table gives the current price of '+p+'?'),
       prompt('Compare the restored line with the original receipt. Could you recover the other two?'),
       label('Three lines recovered.','All seven fields per line match the 1NF data. No extra rows were created.')][n];
  });
  const cases=[
    ['Bag',[key('BagID'),'Items'],[['B1','Pen, pad'],['B2','Pen']],'Each bag holds a list in one field.','1NF','A cell holds a repeating group. Use one row per item.'],
    ['Line',[key('OrderID'),key('ProductID'),'Price'],[[501,'P1',2],[502,'P1',2]],'Each product has one fixed price.','2NF','ProductID alone fixes Price. Move Price to Product.'],
    ['Order',[key('OrderID'),'CustomerID','Name'],orders,'Each customer has one current name.','3NF','CustomerID determines Name. Store Name once with CustomerID.'],
    ['Line',[key('OrderID'),key('ProductID'),'Qty'],rel.OrderLine.rows,'Only the pair determines quantity.','None','Every value is atomic. Qty needs both IDs. No other non-key field determines it, so this is in 3NF.']
  ];
  walk('judge-3nf','Testing tables for 3NF',['Bag','Check bag','Price','Check price','Name','Check name','Quantity','Check line'],(n,s)=>{
    const i=Math.floor(n/2),[name,h,rows,rule,fail,reason]=cases[i],shown=n%2,choice=s['guess'+i];
    return lead('Which is the first rule this table breaks? The only candidate key is underlined.')+
      split(group(name,[h,...rows]),'<div class="ord-rule">'+title('Case '+(i+1)+' of 4',lead(rule))+
      pick('guess'+i,choice,{'1NF':'1NF','2NF':'2NF','3NF':'3NF',None:'None'},'First failure',null)+'</div>')+
      (shown?label((choice?choice===fail?'Correct. ':'Check again. ':'')+(fail==='None'?'Passes all three.':'Fails '+fail+'.'),reason):
       prompt('Use the rule as well as the values. Point to the relevant field or fields.'))+
      (n===7?'<p>A foreign key may repeat. The diagram alone cannot prove 3NF.</p>':'');
  });
  const copies=[[101,1,'A1'],[102,1,'A1'],[103,2,'B1']];
  const books=[[1,'Atlas','J. Ade'],[2,'Orbit','H. Lin']];
  walk('new-identifier','Normalisation · introduce a missing key',['Inspect','Check title','Assign IDs'],(n,s)=>{
    const other=s.catalogue==='second';
    const source=other?[...copies,[104,3,'C4']]:copies;
    const titles=other?[...books,[3,'Atlas','R. Ali']]:books;
    return lead('A paper catalogue has no BookID. The librarian confirms copies 101 and 102 are the same edition. Two editions can share a title.')+
      pick('catalogue',other?'second':'base',{base:'Three copies',second:'Add another edition'},'Catalogue')+
      group('Older catalogue · one row per physical copy',[[key('CopyID'),'Title','Author','Shelf',...(n===2?['New BookID']:[])],
        ...source.map(([copy,b,shelf])=>[copy,hit(titles[b-1][1],n===1&&b!==2),titles[b-1][2],shelf,...(n===2?[hit(b,b===1)]:[])])])+
      [prompt('Could Title be the key for an edition? Try adding another edition.'),
       label('Title can repeat.',other?'Two different authors have editions of Atlas here.':'A shared spelling alone cannot establish that two editions are the same.'),
       label('One BookID per edition.','The same ID may occur on many copies. A shelf position belongs to the physical copy.')][n];
  });
  walk('assign-key','Normalisation · keep edition and copy facts separate',['Locate','Match edition','Move copy'],(n,s)=>{
    const id=Number(s.copy||102),b=copies.find(r=>r[0]===id)[1];
    return lead('Use the original three copies in the paper catalogue. This exercise leaves the working library unchanged.')+
      pick('copy',id,{101:'101',102:'102',103:'103'},'Physical copy')+
      split(group('Book · one row per edition',[[key('BookID'),'Title','Author'],...books.map(r=>mark(r,n>0&&r[0]===b))]),
        group('Copy · BookID is a foreign key',[[key('CopyID'),'BookID','Shelf'],...copies.map(([c,k,f])=>
          [hit(c,c===id),hit(k,c===id),c===id&&n===2?'<s>'+f+'</s> '+hit('B2',true):f])]))+
      [prompt('Who wrote the book on copy '+id+'? Match the ID values.'),
       prompt(books[b-1][2]+' wrote '+books[b-1][1]+'. What changes if this copy moves to shelf B2?'),
       label('One cell changed.','Only Copy.Shelf for '+id+' changes. The edition data and the other copies stay as they were.')][n];
  });
  function rating(repeat) {
    return band([group('Reader',[[key('ReaderID'),'Address'],['R1','North Road'],['R2','Park Lane']]),
      group('Rating',[repeat?[key('RatingID'),'ReaderID','BookID','Score']:[key('ReaderID'),key('BookID'),'Score'],
        ...[['R1','B1',4],['R1','B2',2],['R2','B1',5],...(repeat?[['R1','B1',3]]:[])].map((r,i)=>repeat?[i+1,...mark(r,i===0||i===3)]:r)]),
      group('Book',[[key('BookID'),'Title'],['B1','Atlas'],['B2','Orbit']])],'ord-rating');
  }
  walk('design','3NF design · resolve a many-to-many relationship',['Read','Separate facts','Link ratings','Change rule'],(n,s)=>{
    const repeat=n===3&&s.rule!=='once';
    return lead('Readers rate books. Each reader has one address. Each book has one title. Store one score per reader and book in exactly three tables.')+
      [group('Original submissions',[['Reader','Address','Book','Title','Score'],['R1','North Road','B1','Atlas',4],['R1','North Road','B2','Orbit',2],['R2','Park Lane','B1','Atlas',5]]),
       split(group('Reader',[[key('ReaderID'),'Address'],['R1','North Road'],['R2','Park Lane']]),group('Book',[[key('BookID'),'Title'],['B1','Atlas'],['B2','Orbit']])),
       rating(false),
       pick('rule',repeat?'several':'once',{once:'One score',several:'Several scores'},'Vary the rule per pair',null)+rating(repeat)][n]+
       [prompt('Which facts belong to a reader alone? Which need both IDs?'),
        prompt('Reader and Book preserve the two descriptions. Can you recover the scores yet?'),
        label('Rating links the tables.','Each ID is a foreign key. Only their combination determines Score.'),
        repeat?label('New rule.','R1 can rate B1 twice. Give each rating its own RatingID and retain both foreign keys.'):
          label('Original rule.','The same reader and book cannot appear together twice.')][n];
  });
  summary('nf-summary','1NF, 2NF and 3NF compared',
    table(['Form','Test each relation in order','Repair a failure'],[
      ['1NF','One atomic value per field. No repeating groups. Identify a key.','Store items on separate rows. Split given and family names if searched separately.'],
      ['2NF','Also require every non-key attribute to depend on the whole of every candidate key.','Remove partial dependencies. Store each fact with the part that fixes it.'],
      ['3NF','Also remove transitive dependencies through non-key attributes.','Store the determining field and its facts separately. Keep a foreign key.']
    ],'ord-check')+label('A determinant fixes another value.','Use the business rules. Agreement in a few records is not proof.'));
  summary('design-summary','How to explain or produce a 3NF design',
    split(title('Check the design',`<ol class="ord-audit"><li>Underline every part of each primary key. Identify foreign keys and resolve many-to-many links.</li>
      <li>Test atomic values, whole keys and transitive dependencies. For a failure, name the fields and give the rule they break.</li>
      <li>Reconstruct a record and change a shared fact. Check for lost facts or extra matches.</li></ol>`),
      title('Variation · extra tables allowed',lead('Rating 7 has two scores, one per criterion. Criterion 1 is plot and 2 is style.')+
       group('Detail',[[key('RatingID'),key('CriterionID'),'Score'],[7,1,4],[7,2,5]])+
       label('One score per pair.','Both IDs are foreign keys to Rating and Criterion. Neither ID alone fixes Score.'))));
  walk('nf-answer','3NF · justify a decision',['Read','Test key','Write answer'],n=>
    lead('Does Product meet 3NF? All values are single. ProductID is the only candidate key and only it determines other attributes.')+
    split(relation('Product'),title('Explain your answer',[
      prompt('Which evidence rules out repeating groups, partial dependencies and transitive dependencies?'),
      '<p>One value per field. One single-field candidate key. Neither Item nor Price determines the other.</p>',
      '<blockquote>There are no repeating groups. Item and Price depend fully on ProductID. Neither depends on another non-key attribute, so Product is in 3NF.</blockquote>'][n])));

  section('8.1 · Database concepts checkpoint');
  checkpoint('concepts');
  task('workshop','Workshop enrolments',5,'Each workshop lists several pairs (BadgeID, Hours). Each badge occurs once per workshop. The workshop has one Title and each badge has one BadgeColour. Hours may differ across workshops. Show two 1NF rows for W7, Clay, with (B1, 2) and (B4, 1), both red. Name the partial dependencies and give the final 3NF design.',
    ['Two rows with atomic fields.','WorkshopID alone fixes Title.','BadgeID alone fixes BadgeColour.','Separate Workshop and Badge with their keys.','A linking relation holds both FKs as its composite key and Hours.'],
    'Rows (W7, Clay, B1, red, 2) and (W7, Clay, B4, red, 1). WorkshopID → Title and BadgeID → BadgeColour are partial dependencies. Workshop(<u>WorkshopID</u>, Title), Badge(<u>BadgeID</u>, BadgeColour), Attendance(<u>WorkshopID</u>, <u>BadgeID</u>, Hours). Both IDs in Attendance are FKs.');
  task('trail','Trail inspection',3,'Inspection(VisitID, TrailID, TrailName, Condition) has single values. VisitID is its only key. Each trail has one name. A trainee claims that a single-field primary key proves 3NF. Evaluate the claim and give a corrected design.',
    ['A single candidate key of one field rules out partial dependency here.','VisitID → TrailID → TrailName is transitive.','Separate Trail and retain TrailID as a reference.'],
    'There is no partial dependency, but TrailID determines TrailName, so the name depends transitively on VisitID. Use Trail(<u>TrailID</u>, TrailName) and Inspection(<u>VisitID</u>, TrailID FK, Condition).');
})();
