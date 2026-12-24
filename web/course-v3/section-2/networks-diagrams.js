/* Editable network drawings. Each view uses the same device positions while its links or resources change. */
(() => {
  'use strict';

  function words(x, y, value, cls = '') {
    return `<text x="${x}" y="${y}" class="ns-words ${cls}">${value}</text>`;
  }
  function symbol(kind, x, y, { screen = '', size = 1, off = false } = {}) {
    const drawing = {
      laptop: `<rect x="-20" y="-16" width="40" height="29" rx="3" class="ns-case"/><rect x="-16.5" y="-12.5" width="33" height="21.5" rx="1" class="ns-glass"/><path d="M-20 14h40l6 5h-52z" class="ns-metal"/>${words(0,-1,screen,'ns-screen')}`,
      server: '<path d="M-17-19h28l7 5v36h-35z" class="ns-case"/><path d="M-17-12h35M-17-1h35M-17 10h35" class="ns-line"/>'+[-7,4,15].map(v=>`<path d="M-11 ${v}h13" class="ns-slot"/><circle cx="10" cy="${v}" r="1.7" class="ns-led"/>`).join(''),
      switch: `<path d="M-26-9l6-6h40l6 6v20h-52z" class="ns-case"/><path d="M-25-8h50" class="ns-line"/>${[-17,-7,3,13].map(v=>`<rect x="${v}" y="1" width="7" height="5" class="ns-port"/>`).join('')}`,
      gateway: '<path d="M-18 0v-20m35 20v-20" class="ns-line"/><rect x="-24" y="-4" width="48" height="17" rx="4" class="ns-case"/><path d="M-17 5h12m17 0h5" class="ns-slot"/><circle cx="3" cy="5" r="2" class="ns-led"/>',
      wap: '<path d="M-18-8q18-16 36 0m-30 6q12-10 24 0m-17 6q5-4 10 0" class="ns-line"/><rect x="-18" y="9" width="36" height="7" rx="3" class="ns-case"/>',
      router: '<ellipse cy="4" rx="22" ry="10" class="ns-case"/><path d="M-22-3v7c0 13 44 13 44 0v-7" class="ns-case"/><ellipse cy="-3" rx="22" ry="10" class="ns-glass"/><path d="M-11-6H11M7-9l4 3-4 3M11 0H-11m4-3-4 3 4 3" class="ns-rule"/>',
      printer: '<path d="M-13-6v-15h26v15" class="ns-sheet"/><path d="M-20-7h40l4 5v17h-48V-2z" class="ns-case"/><path d="M-13 9h26v12h-26z" class="ns-sheet"/><path d="M-9 14h14m-14 3h17" class="ns-rule"/><circle cx="16" cy="1" r="2" class="ns-led"/>',
      file: `<path d="M-15-19H5l10 10v29h-30z" class="ns-sheet"/><path d="M5-18v10h10M-9 14H8" class="ns-rule"/>${words(0,3,screen,'ns-file-text')}`,
      cpu: '<rect x="-14" y="-14" width="28" height="28" rx="4" class="ns-case"/><rect x="-8" y="-8" width="16" height="16" rx="2" class="ns-chip"/>'+[-9,0,9].map(v=>`<path d="M${v} -20v6m0 28v6M-20 ${v}h6m28 0h6" class="ns-line"/>`).join(''),
      storage: '<path d="M-18-12v24c0 10 36 10 36 0v-24z" class="ns-case"/><ellipse cx="0" cy="-12" rx="18" ry="7" class="ns-glass"/><path d="M-18 0c0 9 36 9 36 0M-18 8c0 9 36 9 36 0" class="ns-rule"/>',
      sensor: `<path d="M-8 10-13 19H13L8 10M0-14v-6m-10 0q10-8 20 0" class="ns-line"/><circle cy="0" r="13" class="ns-case"/>${words(0,0,screen,'ns-device-id')}`
    };
    return `<g transform="translate(${x} ${y}) scale(${size})" class="ns-symbol${off ? ' ns-off' : ''}">${drawing[kind]}</g>`;
  }
  function zone(x, y, width, height, label, alt = false) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="9" class="ns-zone${alt ? ' ns-provider' : ''}"/>${words(x + width/2,y+15,label,'ns-zone-label')}`;
  }
  function link(x1, y1, x2, y2, cls = '') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ns-link ${cls}"/>`;
  }
  function arrow(x1, y1, x2, y2, cls = '') {
    const angle = Math.atan2(y2-y1,x2-x1)*180/Math.PI;
    return link(x1,y1,x2,y2,'ns-send '+cls)+`<path transform="translate(${x2} ${y2}) rotate(${angle})" d="M0 0l-9-5v10z" class="ns-arrow ${cls}"/>`;
  }
  function fault(x, y) {
    return `<g transform="translate(${x} ${y})"><circle r="9" fill="#fffef9"/><path d="M-5-5 5 5m-10 0 10-10" class="ns-break"/></g>`;
  }
  function picture(height, description, content, caption = '') {
    return `<figure class="ns-picture"><svg role="img" aria-label="${description}" viewBox="0 0 480 ${height}" class="ns-svg">${content}</svg>${caption ? `<figcaption class="net-caption">${caption}</figcaption>` : ''}</figure>`;
  }
  function workshop(step) {
    const desks = [42,108,174,240].flatMap(x => [[x,32],[x,112]]);
    const live = step > 0;
    const centre = [141,72];
    const wires = live ? desks.map(([x,y])=>link(x,y,...centre)).join('')+link(...centre,394,72,'ns-send') : '';
    const devices = desks.map(([x,y],i) => symbol('laptop',x,y,{screen:live ? '' : i === 0 ? 'v2' : 'v1',size:.87})).join('');
    const shared = step === 1 ? symbol('server',398,69)+symbol('file',438,64,{screen:'v2',size:.95})+words(404,111,'Shared file') : step === 2 ? symbol('printer',399,71,{size:1.15})+words(397,113,'Shared printer') : symbol('file',401,58,{screen:'v2'})+words(394,101,'New pattern');
    const title = ['Find the corrected desk.','One updated master copy serves eight desks.','Eight desks can send jobs to one printer.'][step];
    return picture(138,title,wires+devices+(live ? symbol('switch',...centre,{size:.74}) : '')+shared,title);
  }
  function campuses(step) {
    const wireless = step >= 2, local = step === 0 || step === 4;
    const predict = step === 3, carrierDown = step >= 3;
    const captions = [
      'A prints inside the North LAN. Follow the highlighted cables.',
      'A requests a file from the South LAN. Trace both switches and both routers.',
      'A now joins by Wi-Fi. Follow the radio link to the WAP and the cable from the WAP to the switch.',
      'The carrier link fails. Can A print locally? Can A fetch the South campus file?',
      'A can print through its WAP and switch. Its request to the South campus server cannot cross the failed link.'
    ];
    function campus(north, x0, y0) {
      const side = north ? 'north' : 'south';
      const x = value => north ? value : 324-value;
      function edge(from, to, x1, y1, x2, y2, on, radio = false) {
        const active = on && !predict;
        const line = link(x(x1),y1,x(x2),y2,(active?'ns-send ':'')+(radio?'ns-wireless':''));
        return `<g data-edge="${side}-${from}-${to}" data-active="${active}">${line}</g>`;
      }
      function node(id, kind, px, py, label, options = {}) {
        const labelX = kind === 'wap' ? px+36 : px;
        return `<g data-device="${side}-${id}">${symbol(kind,x(px),py,options)}${words(x(labelX),py+29,label,'ns-short ns-node-label')}</g>`;
      }
      let body = zone(2,2,320,174,(north?'North':'South')+' campus LAN',!north);
      if (north && wireless) {
        body += edge('pc','wap',62,55,139,66,true,true)+words(x(99),39,'Wi-Fi','ns-short');
      } else {
        body += edge('pc','switch',47,55,151,125,north);
      }
      body += edge('wap','switch',151,69,151,125,north&&wireless);
      body += edge('switch',north?'printer':'server',151,125,47,125,north?local:!local);
      body += edge('switch','router',151,125,265,125,!local);
      body += node('pc','laptop',47,55,north?'Laptop A':'PC B',{screen:north?'A':'B',size:.88});
      body += node('wap','wap',151,55,'WAP',{size:.9});
      body += node('switch','switch',151,125,'Switch',{size:.9});
      body += node('router','router',265,125,'Router');
      body += north ? node('printer','printer',47,125,'Printer',{size:.8}) : node('server','server',47,125,'File server',{size:.8});
      return `<g transform="translate(${x0} ${y0})" data-campus="${side}">${body}</g>`;
    }
    function view(compact) {
      // Stack the campuses on small displays. Both versions show exactly the same edges and fault.
      const secondX = compact ? 0 : 432, secondY = compact ? 240 : 0;
      const firstRouter = [265,125], secondRouter = [secondX+59,secondY+125];
      let body = campus(true,0,0);
      if (step > 0) {
        body += campus(false,secondX,secondY);
        const state = carrierDown ? 'ns-failed' : 'ns-send';
        const cable = compact ? `M285 125H311V201H14V365H39` : `M285 125H${secondRouter[0]-20}`;
        body += `<path data-edge="carrier" data-active="${!carrierDown}" d="${cable}" class="ns-link ${state}" fill="none"/>`;
        const labelX=compact?164:379, labelY=compact?188:82;
        body += words(labelX,labelY,'Carrier · 180 km','ns-short')+words(labelX,compact?223:153,carrierDown?'WAN link down':'WAN link','ns-short');
        if (carrierDown) body += fault(compact?164:379,compact?201:firstRouter[1]);
      }
      const width = compact ? 324 : 756, height = step>0 && compact ? 422 : 180;
      return `<svg class="ns-campus-svg ${compact?'ns-campus-mobile':'ns-campus-wide'}" role="img" aria-label="${captions[step]}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
    }
    return `<figure class="ns-picture ns-campus" data-campus-step="${step+1}">${view(false)}${view(true)}<figcaption class="net-caption">${captions[step]}</figcaption></figure>`;
  }

  // Application messages are addressed to another computer. Physical LAN cables lead to a switch.
  function lanCables(left, right, centre, switchY) {
    const point=[240,switchY];
    const below = centre && centre[1] > switchY;
    const cableFrom = ([x,y]) => link(x,y,...point,'ns-cable');
    return cableFrom(left)+cableFrom(right)+(centre?cableFrom(centre):'')+
      symbol('switch',...point,{size:.8})+words(below?323:240,switchY+19,'LAN switch','ns-node-label');
  }
  function message(x1,y1,x2,y2,reply=false) {
    return arrow(x1,y1,x2,y2,reply?'ns-message ns-return':'ns-message');
  }
  function serviceLegend(linkLabel = 'LAN cable') {
    return '<div class="ns-legend">' +
      (linkLabel ? '<span><i class="ns-cable-key"></i>' + linkLabel + '</span>' : '') +
      '<span><i class="ns-message-key"></i>Request</span><span><i class="ns-message-key ns-reply-key"></i>Reply</span></div>';
  }
  function servicePicture(height, description, body, caption='', linkLabel) {
    return '<div class="ns-service">' + picture(height,description,body,caption) + serviceLegend(linkLabel) + '</div>';
  }
  function reservations(step) {
    let content = lanCables([80,85],[400,85],[240,100],136);
    content += symbol('laptop',60,78,{screen:step===2?'12 ✓':'A'})+symbol('server',240,78)+symbol('laptop',420,78,{screen:'B'});
    content += words(55,112,'Desk A')+words(329,78,'Locker server')+words(425,112,'Desk B');
    content += symbol('file',240,19,{size:.7})+words(329,19,'Locker 12: '+(step?'held':'free'));
    if (step===0) content += message(80,71,223,71)+words(151,52,'Reserve 12');
    if (step===1) content += arrow(240,59,240,33,'ns-local')+words(329,46,'Update record');
    if (step===2) content += message(223,71,80,71,true)+words(151,52,'Confirmed');
    return servicePicture(169,[
      'Desk A asks the server to reserve locker 12, currently free.',
      'The server marks locker 12 as held in its own shared record.',
      'The server confirms the reservation to Desk A. Desk B has sent no request.'
    ][step],content);
  }
  function peerRoles(step) {
    const reverse = step === 1, off = step === 2;
    let content = lanCables([82,95],[398,95],null,139);
    content += symbol('laptop',68,76,{screen:'A'})+symbol('laptop',412,76,{off,screen:'B'})+
      words(58,121,'Arun')+words(420,121,off?'Bea offline':'Bea')+
      symbol('file',25,21,{size:.7})+words(87,21,'Fox photo')+symbol('file',367,21,{size:.7})+words(428,21,'Owl photo');
    const [from,to] = reverse ? [392,88] : [88,392];
    content += message(from,67,to,67)+words(240,48,reverse?'Bea asks for the fox':'Arun asks for the owl');
    if (off) content += fault(359,67)+words(240,98,'No reply');
    else content += message(to,83,from,83,true)+words(240,100,reverse?'Arun sends the fox':'Bea sends the owl');
    return servicePicture(172,['Arun requests the owl. Bea provides it.','Bea requests the fox. Arun provides it.','Arun requests the owl. Bea is offline and cannot reply.'][step],content);
  }
  function survey(step) {
    const connected = step === 0;
    // The chip identifies the CPU running this app. Both computers have processors.
    function device(kind, x, label, runsApp, screen = '') {
      const icon = symbol(kind, x, 51, { screen });
      if (!runsApp) return words(x, 17, label) + icon;
      return `<g data-survey-host="${kind}">` + zone(x - 62, 2, 124, 128, label) + icon +
        symbol('file', x - 46, 88, { size: .5 }) + words(x + 12, 88, 'Stores map') +
        symbol('cpu', x - 46, 115, { size: .5 }) + words(x + 12, 115, 'Runs app') + '</g>';
    }
    function view(local) {
      const label = local ? 'Thick client' : 'Thin client';
      const screen = connected ? '5 km' : step === 1 ? '' : local ? '✓' : '…';
      const devices = device('laptop', 64, label, local, screen) + device('server', 272, 'Server', !local);
      const traffic = connected
        ? message(84, 43, 255, 43) + words(168, 24, '2 points') +
          message(255, 60, 84, 60, true) + words(168, 79, '5 km')
        : link(84, 51, 255, 51, 'ns-failed') + fault(169.5, 51) + words(168, 30, 'Link lost');
      const description = connected
        ? 'The thin client sends two points. The server uses its stored map to calculate the distance and returns 5 km for display.'
        : label + ' disconnected. The ' + (local ? 'laptop' : 'server') + ' stores the map and runs the distance app.';
      const result = local ? 'Local tool still runs' : 'No reply reaches the client';
      const caption = step === 1 ? 'New distance?' : result;
      return `<figure><svg viewBox="0 0 336 132" class="ns-svg" role="img" aria-label="${description}">${devices}${traffic}</svg>` +
        (connected ? '' : `<figcaption>${caption}</figcaption>`) + '</figure>';
    }
    if (connected) return '<div class="ns-survey-link">' + view(false) + serviceLegend(false) + '</div>';
    return '<div class="ns-pair ns-survey">' + view(false) + view(true) + '</div>';
  }
  function provider(server, offline, sent) {
    const peerOff=offline==='peer-b', serverOff=offline==='server';
    const failed=server?serverOff:peerOff;
    // Keep the server below the switch, clear of both peer messages. Going offline leaves the cables in place.
    let body=lanCables([80,55],[400,55],[240,126],92);
    body+=symbol('laptop',60,44,{screen:'A'})+symbol('server',240,145,{off:serverOff})+symbol('laptop',420,44,{screen:'B',off:peerOff});
    body+=words(60,13,server?'Client A':'Peer A')+words(338,133,serverOff?'Server offline':'Library server')+words(420,13,peerOff?'B offline':server?'Laptop B':'Peer B');
    body+=`<g data-map-holder="${server?'server':'peer-b'}">` + symbol('file',server?282:458,server?159:44,{size:.7}) + words(server?345:419,server?159:83,'Only map') + '</g>';
    if (sent) {
      body+=server?message(73,63,223,138):message(80,34,400,34);
      if (failed) body+=server?fault(197,125):fault(365,34);
      else body+=server?message(223,155,47,63,true):message(400,48,80,48,true);
    }
    const holder=server?'the library server':'Peer B';
    const result=!sent?'Predict the response':failed?'Request fails · No reply':'Map received from '+holder;
    return servicePicture(175,`The only map is on ${holder}. ${serverOff?'The server is offline. ':peerOff?'Laptop B is offline. ':''}${sent?'A requests the map. ':''}${result}.`,body,result);
  }
  function cloudResources(step) {
    const storage = step === 2;
    const description = [
      'The print shop requests processing capacity. The cloud provider allocates four processors.',
      'The shop sends the designs to the four processors. The provider returns the print files to the shop.',
      'The shop sends files to the provider for storage.'
    ][step];
    let body = zone(248,5,228,134,'Cloud resource pool',true) +
      symbol('laptop',52,74,{screen:'Shop',size:1.2}) + words(52,113,'Print shop');
    if (storage) {
      body += symbol('storage',332,72,{size:1.35}) + symbol('file',390,72) + words(362,114,'Remote storage');
    } else {
      body += [293,339,385,431].map(x => symbol('cpu',x,70,{size:.85})).join('');
      body += words(362,114,step === 0 ? '4 processors allocated' : '4 processors working');
    }
    body += message(76,64,248,64) + words(162,44,['Request capacity','Send designs','Save files'][step]);
    if (step === 1) body += message(248,84,76,84,true) + words(162,105,'Print files');
    return servicePicture(144,description,body,'',false);
  }
  function deployment() {
    function pool(shared) {
      const heading = shared ? 'Public cloud' : 'Private cloud';
      const caption = shared ? 'A and B share infrastructure. Each organisation controls access to its files.'
        : 'Only organisation A uses this pool. It can be hosted on-site or off-site.';
      const clients = shared ? [['A',34],['B',86]] : [['A',60]];
      const body = zone(90,5,149,110,shared ? 'Shared pool' : 'Dedicated pool',true) +
        symbol('server',137,69) + symbol('server',192,69) +
        clients.map(([name,y]) => symbol('laptop',29,y,{screen:name}) + link(49,y,90,y,'ns-cable')).join('');
      return `<figure><h2>${heading}</h2><svg viewBox="0 0 242 120" class="ns-svg" role="img" aria-label="${heading}. ${caption}">${body}</svg><figcaption>${caption}</figcaption></figure>`;
    }
    return `<div class="ns-pair ns-cloud-pools">${pool(true)}${pool(false)}</div>`;
  }
  function cloudAccess(remote, outage, checked) {
    const linkDown = outage === 'internet', serviceDown = outage === 'service';
    const reached = !remote || !linkDown;
    const delivered = checked && reached && !serviceDown;
    const host = remote ? 'off-site public cloud' : 'on-site private cloud';
    const status = linkDown ? 'The internet link is broken.' : serviceDown ? 'The order service is down.' : 'The network and service work.';
    const result = !checked ? '' : delivered ? ' The order reaches the desk.' : ' No reply reaches the desk.';

    // Physical links stay in place. Only the off-site exchange passes through the gateway.
    let body = zone(3,4,250,174,'Shop LAN') + zone(343,4,134,174,'Public cloud',true) +
      link(70,67,160,67,'ns-cable') + link(51,89,107,130,'ns-cable') +
      link(220,67,363,67,linkDown ? 'ns-failed' : 'ns-cable') + words(298,39,'Internet') +
      symbol('laptop',45,65,{screen:'Desk',size:1.25}) + symbol('gateway',190,62,{size:1.25}) + words(190,94,'Gateway') +
      symbol('server',124,130,{off:!remote && serviceDown}) + words(112,164,'Private cloud') +
      symbol('server',380,67,{off:remote && serviceDown}) + words(380,101,'Host') + words(410,164,'Off-site');
    const [x,y] = remote ? [444,67] : [212,130];
    body += `<g data-order-host="${remote ? 'remote' : 'local'}">` + symbol('file',x,y,{size:.85}) + words(x,y+34,'Order') + '</g>';
    if (linkDown) body += fault(298,67);
    if (serviceDown) body += remote ? fault(380,67) : fault(124,130);
    if (checked && remote) {
      body += message(70,59,160,59);
      if (reached) body += message(220,59,363,59);
      if (delivered) body += message(363,75,220,75,true) + message(160,75,70,75,true);
    } else if (checked) {
      body += message(68,89,107,118);
      if (delivered) body += message(107,143,34,89,true);
    }
    return servicePicture(182,`The order is in the ${host}. ${status}${result}`,body,'','Link');
  }
  function backup(reveal) {
    const version = (x,y,n) => symbol('file',x,y,{size:.8}) + words(x+28,y,'v'+n);
    const times = ['14:00','14:10','14:20','Recovery'];
    let body = arrow(119,36,474,36,'ns-time') +
      [150,240,331,429].map((x,i) => words(x,15,times[i]) + link(x,31,x,42)).join('') +
      words(58,68,'Working file') + version(140,68,2) + version(230,68,3) +
      fault(331,68) + words(331,91,'Deleted') +
      words(58,140,'Backup') + '<rect class="ns-zone" x="119" y="117" width="351" height="46" rx="9"/>' +
      version(140,140,2) + words(288,140,'Retained copy') + arrow(140,84,140,117,'ns-local');
    body += reveal ? arrow(419,117,419,84,'ns-return') + version(419,68,2) : words(429,68,'?');
    return '<div class="ns-service">' + picture(168, 'Backup at 14:00 from v2. Edit to v3 at 14:10. Working file deleted at 14:20.' +
      (reveal ? ' Restore v2 from the backup.' : ' Which version can be recovered?'), body) + '</div>';
  }
  function hosts() {
    return picture(111,'Laptop A sends a locally addressed frame carrying a packet to laptop B.',symbol('laptop',54,52,{screen:'A'})+symbol('laptop',425,52,{screen:'B'})+arrow(74,59,405,59)+words(54,91,'Sender')+words(425,91,'Recipient')+`<rect x="145" y="23" width="188" height="43" rx="5" class="ns-envelope"/><rect x="221" y="30" width="100" height="29" rx="3" class="ns-chip"/>`+words(182,44,'To B','ns-short')+words(271,44,'Packet','ns-short')+words(241,88,'Frame on the local link','ns-short'));
  }
  window.NetworkDiagrams={symbol,words,fault,workshop,campuses,reservations,peerRoles,survey,provider,cloudResources,deployment,cloudAccess,backup,hosts};
})();
