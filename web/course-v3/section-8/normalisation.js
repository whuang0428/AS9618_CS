(() => {
  'use strict';
  const {section,page,demo,worked,summary,task,lead,prompt,table,pairs,split,caption,hit,at,read,
    order1NF: lines,orderRelations: rel,checkpoint} = S8;
  // Every view uses the same seven facts. In the paper order the final four
  // fields repeat as a list. In 1NF each of those entries gets its own row.
  const orders = rel.SalesOrder2NF.rows;
  const itemList = (active=0,source=orders) => table(['Order ID','Customer ID','Customer name','Items · ID, item, price, qty'],
    source.map(([id,customer,name])=>{
      const items=lines.map((line,i)=>line[0]===id?
        '<span class="nf-item">'+hit(line.slice(3).join(', '),active===i+1)+'</span>':'').join('');
      return [id,customer,name,items];
    }),'nf-list');
  const fields = ['Order ID','Customer ID','Name','Product ID','Item','Price','Qty'];
  const key = label => '<u>'+label+'</u>';
  function orderTable(focus=[],n,source=lines) {
    const heads=fields.map((label,i)=>i===0||i===3?key(label):label);
    const values=source.map((line,i)=>line.map((v,j)=>
      n===undefined?hit(v,focus.includes(j)):at(n,i+1,v)));
    return table(heads,values,'nf-lines');
  }
  const mini = {
    Product: ['Product ID','Item','Price'],
    SalesOrder2NF: ['Order ID','Customer ID','Name'],
    OrderLine: ['Order ID','Product ID','Qty'],
    SalesOrder: ['Order ID','Customer ID'],
    Customer: ['Customer ID','Name']
  };
  function relation(label,id,state='shown'){
    const source=rel[id];
    const headers=mini[id].map((h,i)=>source.headers[i].includes('PK')?key(h):h);
    const values=source.rows.map(r=>r.map(value=>state==='waiting'?'—':value));
    return '<section class="nf-relation '+state+'" data-relation="'+id+'">'+
      caption(label,table(headers,values,'compact'))+'</section>';
  }
  const form = (name,body) => '<section class="nf-form">'+caption(name,body)+'</section>';
  const block = (n,step) => n<step?'waiting':n===step?'current':'shown';
  const stable = () => '<div class="nf-pair">'+relation('Product','Product')+relation('OrderLine','OrderLine')+'</div>';
  const finalOrders = n => '<div class="nf-pair">'+relation('Customer','Customer',block(n,1))+
    relation('SalesOrder','SalesOrder',block(n,2))+'</div>';

  section('8.1 · Normalisation to 3NF');
  page('first-nf','Normalisation · repeating groups',
    lead('Amina orders supplies for the library. In order 501 she buys 3 pens at 2 each and 1 pad at 5. In order 502 she buys 2 more pens.')+
    form('Unnormalised form (UNF) · one row per order',itemList())+
    prompt('Find P2 in order 501. Can you change its quantity (qty) without opening the list in that cell?'),
    'Each order has one customer. Each product appears at most once per order and has one current price. We will keep every fact while changing how it is stored.');
  demo('atomic','First normal form (1NF) · one row per item',
    lead('Take one item from the list per step. Copy its order and customer into the new row.'),3,
    n=>({html:'<div class="nf-stack">'+(n===3?'':form('Order '+lines[n][0]+' · next item',itemList(n+1,orders.filter(r=>r[0]===lines[n][0]))))+
      form('1NF · one value in each field',orderTable([],n))+'</div>',
      note:['Start with the pen in order 501. Which customer and quantity belong on the first row?',
        'The first row records 3 pens for C7, Amina. What stays the same when we copy the pad?',
        'Order 501 now has two rows. Does the next pen belong to this order?',
        'All three rows keep C7 and Amina. Order ID and Product ID together identify each line. The underlined fields form the primary key.'][n]}));

  page('dependency','Functional dependency',
    lead('A → B means that each allowed A value determines one B value. Look at the quantities for P1 and for order 501.')+
    orderTable([0,3,6])+
    prompt('P1 always names Pen by rule. Does P1 alone determine the quantity? Does 501 alone determine it?'),
    'P1 gives quantities 3 and 2. Order 501 gives 3 and 1. Each pair fixes one quantity. A counterexample can disprove a rule. Agreement in a sample cannot prove it.');
  demo('second-nf','Second normal form (2NF) · split the table',
    lead('A non-key field lies outside all candidate keys. Which fields need only part of the underlined key?'),3,
    n=>({html:'<div class="nf-stack">'+
      (n<3?form('1NF · compare the highlighted fields',orderTable([[0,3],[3,4,5],[0,1,2]][n])):'')+
      [ '',relation('Product','Product','current'),relation('SalesOrder','SalesOrder2NF','current'),
        '<div class="nf-trio">'+relation('Product','Product')+relation('SalesOrder','SalesOrder2NF')+
          relation('OrderLine','OrderLine','current')+'</div>'][n]+'</div>',
      note:['Look at P1 in two orders. Which facts are the same even when the order changes?',
        'Product ID alone fixes the item and price. That is a partial dependency. Keep one row per product.',
        'Order ID alone fixes the customer details. Keep one row per order. Why does Amina still appear twice?',
        'Only the pair fixes quantity. Each non-key field now depends on its whole key. That is 2NF.'][n]}));
  page('split-2nf','Second normal form · keep the links',
    lead('OrderLine keeps both IDs as foreign keys. Together they form its primary key.')+
    '<div class="nf-trio">'+relation('Product','Product')+relation('SalesOrder','SalesOrder2NF')+
      relation('OrderLine','OrderLine')+'</div>'+
    prompt('Find (502, P1) in OrderLine. Follow P1 to Product and 502 to SalesOrder. What did the customer order?')+
    read(43,'s8-2nf-case','See all seven original fields and the split'),
    'Amina ordered 2 pens at 2 each. Her name still repeats. Which ID determines it?');
  demo('third-nf','Third normal form (3NF)',
    lead('Order ID → Customer ID → Name. This indirect link through a non-key field is a transitive dependency.'),2,
    n=>({html:'<div class="nf-stack"><div class="nf-change">'+
      form('2NF · name stored twice',relation('SalesOrder','SalesOrder2NF'))+
      form('3NF · one name per customer',finalOrders(n))+'</div>'+
      form('Unchanged in 3NF',stable())+'</div>',
      note:['Which fact belongs to C7 even before she places an order?',
        'Keep C7 and Amina together once in Customer. What must both orders keep to find her?',
        'C7 stays as a foreign key. Both orders still lead to Amina. The transitive dependency is gone.'][n]}));

  demo('nf-journey','Normalisation · UNF to 3NF','',3,(n,s)=>{
    const focus=lines.filter(r=>r[0]===501);
    const parts=[
      form('UNF · one item list',itemList(0,orders.filter(r=>r[0]===501))),
      form('1NF · one row per item',orderTable([0,3],undefined,focus)),
      form('2NF · price belongs to P1',table(['Relation','Stored values'],[
        ['Product','P1, Pen, 2'],['OrderLine','501, P1, 3'],['SalesOrder','501, C7, Amina']
      ],'compact')),
      form('3NF · name belongs to C7',table(['Relation','Stored values'],[
        ['SalesOrder','501, C7'],['Customer','C7, Amina']
      ],'compact'))
    ];
    if(s.view==='all')return {html:table(['Stage','Order 501 · three pens','Where is Amina?'],[
      ['UNF','P1 in the list with P2','On order 501'],
      ['1NF','P1 and P2 have separate rows','On both rows'],
      ['2NF','OrderLine (501, P1, 3) · Product (P1, Pen, 2)','SalesOrder (501, C7, Amina)'],
      ['3NF','OrderLine and Product stay unchanged','Customer (C7, Amina)']
    ].map((r,i)=>r.map(v=>hit(v,i===n))),'compact'),note:'Follow the highlighted stage. Order 502 uses the same customer, C7.'};
    return {html:'<div class="nf-stack">'+parts.slice(Math.max(0,n-1),n+1).join('')+'</div>',
      note:['Follow P1 in order 501. How many item rows will both products need?',
        'Two rows for 501. Which fields depend only on P1?',
        'Follow the pen only. Where do the quantity and price now live?',
        'Product and OrderLine stay unchanged. Order 502 also uses C7. How many names must we edit?'][n]};
  },[['view','View',{pair:'Order 501 · compare steps',all:'Whole journey'}]]);
  demo('name-change','Third normal form · update a name',
    lead('C7 changes her name to Amina Khan. Compare one edit in each design, then read the name for each order.'),3,
    n=>({html:table(['Action','Name on every order','Shared Customer row'],[
      ['One edit',at(n,1,'501 → Amina Khan'),at(n,1,'C7 → Amina Khan')],
      ['Read 501',at(n,2,'Amina Khan'),at(n,2,'Amina Khan')],
      ['Read 502',at(n,3,'Amina'),at(n,3,'Amina Khan')]
    ]),note:['Both orders originally show Amina.','In the first design only order 501 has changed.','Order 501 looks correct in both designs.',
      'Order 502 still holds the old spelling in the first design. Both lookups through C7 agree.'][n]}));
  demo('rebuild','Reconstruct the original order lines',
    lead('Use the original name. Start with one OrderLine. Follow its OrderID to C7 and then to Amina. Use its ProductID for name and price.'),3,
    n=>({html:'<p><b>SalesOrder</b> 501 → C7, 502 → C7 &nbsp; <b>Customer</b> C7 → Amina<br><b>Product</b> P1 → Pen at 2, P2 → Pad at 5</p>'+
      table(['Order','Item','Qty','Customer','Name','Price'],rel.OrderLine.rows.map(([o,p,q],i)=>{
        const customer=rel.SalesOrder.rows.find(r=>r[0]===o)[1];
        const name=rel.Customer.rows.find(r=>r[0]===customer)[1];
        const r=rel.Product.rows.find(r=>r[0]===p);
        return [o,p,q,at(n,i+1,customer+' · '+name),at(n,i+1,r[1]),at(n,i+1,r[2])];
      }),'compact'),note:n===3?'All three original lines and all seven facts per line can be recovered.':'Predict the next product and its price. Read one line per step.'}));
  demo('judge-3nf','Testing tables for 3NF',
    lead('The keys are underlined. Write the first rule each relation breaks, or justify 3NF.'),4,
    n=>({html:table(['Relation and rule','Judgement and reason'],[
      ['Bag(<u>BagID</u>, Items) · a list per cell','Fails 1NF. Replace the list with one row per item.'],
      ['Line(<u>OrderID</u>, <u>ProductID</u>, Price) · fixed product price','Fails 2NF. ProductID alone determines Price.'],
      ['Order(<u>OrderID</u>, CustomerID, Name) · one name per customer','Fails 3NF. CustomerID is a non-key attribute that determines Name.'],
      ['Line(<u>OrderID</u>, <u>ProductID</u>, Qty) · one quantity per pair only','In 3NF. Values are atomic. Qty needs the whole pair. No other non-key attribute determines it.']
    ].map(([rule,reason],i)=>[rule,at(n,i+1,reason)]),'compact'),
      note:n===4?'A repeated FK is allowed. A diagram alone cannot prove 3NF.':'Which field determines the fact you are testing?'}));
  page('new-identifier','Normalisation · introduce a missing key',
    lead('An older catalogue has no BookID. Two editions can share a title. Copies 101 and 102 are the same edition. How can we identify it?')+
    table(['CopyID','Title','Author','Shelf'],[[101,'Atlas','J. Ade','A1'],[102,'Atlas','J. Ade','A1'],[103,'Orbit','H. Lin','B1']],'compact')+
    prompt('Which facts describe the edition? Can Title identify it reliably?'),
    'Use a new BookID for each edition. Keep the shelf with each physical copy. A repeated spelling alone would not prove the editions match.');
  page('assign-key','Normalisation · preserve the original facts',
    split(caption('Book · new PK',table(['BookID','Title','Author'],[[1,'Atlas','J. Ade'],[2,'Orbit','H. Lin']])),
      caption('Copy · retain BookID as FK',table(['CopyID','BookID','Shelf'],[[101,1,'A1'],[102,1,'A1'],[103,2,'B1']])))+
    prompt('Trace 102 to its author. Move only 102 to B2. Which other values must change?'),
    'Only Copy.Shelf for 102 changes. The shared title and author stay with Book. This paper design adds Author to the example and leaves the working library unchanged.');
  page('design','Normalised database design from a description',
    lead('Readers rate titles. Each reader has one contact address. Each book has one title. Store one score per reader and book. Use exactly three tables.')+
    pairs(['Decision','Write the relations · underline the PK'],[
      ['One fact per owner','Reader(<u>ReaderID</u>, Address)<br>Book(<u>BookID</u>, Title)'],
      ['One row per pairing','Rating(<u>ReaderID</u>, <u>BookID</u>, Score)'],
      ['Explain the links','Both IDs in Rating are foreign keys. Only their combination determines Score.'],
      ['Check a variation','If several ratings per pair are permitted, use a unique RatingID for each event and retain both references.']
    ]),'Read every requirement again. Check that no original fact has been lost and no table limit has been exceeded.');
  summary('nf-summary','1NF, 2NF and 3NF compared',
    table(['Form','Test each table in order','Repair a failure'],[
      ['1NF','One atomic value per field, no repeating groups. Identify a key.','Store repeated items on separate rows. Split given and family names if searched separately.'],
      ['2NF','Also require each non-key attribute to depend on the whole of every candidate key.','Move facts fixed by part of a key into a table keyed by that part.'],
      ['3NF','Also remove transitive dependencies of non-key facts on keys via non-key attributes.','Give the determinant its own table. Keep its identifier in the original as an FK.']
    ]), 'A determinant is the field or set of fields that fixes another value. Use the stated rules to justify each dependency.');
  summary('design-summary','How to explain or produce a 3NF design',
    pairs(['Command','What to write'],[
      ['Explain why','Check repeating groups and resolve many-to-many links. Show that every non-key fact needs the whole key with no transitive dependency.'],
      ['Explain why not','Name the offending fields and the dependency. State which rule fails and why.'],
      ['Produce a design','Group facts under their keys. Name every table. Underline all parts of each PK and keep the FKs that link the tables.'],
      ['Check the design','Rebuild an original record. Test a repeated pairing and a change to one shared fact.'],
      ['New task · extra tables allowed','Rating 7 now has two scores. Criterion 1 is plot and 2 is style. Detail(<u>RatingID</u>, <u>CriterionID</u>, Score) stores (7, 1, 4) and (7, 2, 5).']
    ]),'Each pair identifies one score. RatingID references Rating and CriterionID references Criterion.');
  worked('nf-answer','3NF · justify a decision','Does Product(ProductID, Name, Price) meet 3NF? Each value is single. Only the ID determines other attributes.',
    [['First rule','Name and Price are single values. There are no repeating groups.'],['Dependencies','Only one candidate key, a single ID. Name and Price do not determine one another.']],
    'There are no repeating groups. Name and Price both depend fully on ProductID. Neither depends on another non-key attribute, so Product is in 3NF.');
  section('8.1 · Database concepts checkpoint');
  checkpoint('concepts');
  task('workshop','Workshop enrolments',5,'Each workshop lists several pairs (BadgeID, Hours). Each badge occurs once per workshop. The workshop has one Title and each badge has one BadgeColour. Hours may differ across workshops. Show two 1NF rows for W7, Clay, with (B1, 2) and (B4, 1), both red. Name the partial dependencies and give the final 3NF design.',
    ['Two rows with atomic fields.','WorkshopID alone fixes Title.','BadgeID alone fixes BadgeColour.','Separate Workshop and Badge with their keys.','A linking relation holds both FKs as its composite key and Hours.'],
    'Rows (W7, Clay, B1, red, 2) and (W7, Clay, B4, red, 1). WorkshopID → Title and BadgeID → BadgeColour are partial dependencies. Workshop(<u>WorkshopID</u>, Title), Badge(<u>BadgeID</u>, BadgeColour), Attendance(<u>WorkshopID</u>, <u>BadgeID</u>, Hours). Both IDs in Attendance are FKs.');
  task('trail','Trail inspection',3,'Inspection(VisitID, TrailID, TrailName, Condition) has single values. VisitID is its only key. Each trail has one name. A trainee claims that a single-field primary key proves 3NF. Evaluate the claim and give a corrected design.',
    ['A single candidate key of one field rules out partial dependency here.','VisitID → TrailID → TrailName is transitive.','Separate Trail and retain TrailID as a reference.'],
    'There is no partial dependency, but TrailID determines TrailName, so the name depends transitively on VisitID. Use Trail(<u>TrailID</u>, TrailName) and Inspection(<u>VisitID</u>, TrailID FK, Condition).');
})();
