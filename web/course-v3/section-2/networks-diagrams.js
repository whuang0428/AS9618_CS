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
      router: '<ellipse cy="4" rx="22" ry="10" class="ns-case"/><path d="M-22-3v7c0 13 44 13 44 0v-7" class="ns-case"/><ellipse cy="-3" rx="22" ry="10" class="ns-glass"/><path d="M-12-3h24m-6-3 6 3-6 3m-1-7-4 4 4 4" class="ns-rule"/>',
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
    const wires = live ? desks.map(([x,y])=>link(x,y,289,72)).join('')+link(289,72,394,72,'ns-send') : '';
    const devices = desks.map(([x,y],i) => symbol('laptop',x,y,{screen:live ? '' : i === 0 ? 'v2' : 'v1',size:.87})).join('');
    const shared = step === 1 ? symbol('server',398,69)+symbol('file',438,64,{screen:'v2',size:.95})+words(404,111,'Shared file') : step === 2 ? symbol('printer',399,71,{size:1.15})+words(397,113,'Shared printer') : symbol('file',401,58,{screen:'v2'})+words(394,101,'New pattern');
    const title = ['Find the corrected desk.','One updated master copy serves eight desks.','Eight desks can send jobs to one printer.'][step];
    return picture(138,title,wires+devices+(live ? symbol('switch',289,72,{size:.64}) : '')+shared,title);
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
        return `<g data-device="${side}-${id}">${symbol(kind,x(px),py,options)}${words(x(px),py+29,label,'ns-short ns-node-label')}</g>`;
      }
      let body = zone(2,2,320,174,(north?'North':'South')+' campus LAN',!north);
      if (north && wireless) {
        body += edge('pc','wap',47,55,151,55,true,true)+words(x(99),39,'Wi-Fi','ns-short');
      } else {
        body += edge('pc','switch',47,55,151,125,north);
      }
      body += edge('wap','switch',151,55,151,125,north&&wireless);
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
    const cableFrom = ([x,y]) => link(x,y,...point,'ns-cable');
    return cableFrom(left)+cableFrom(right)+(centre?cableFrom(centre):'')+
      symbol('switch',...point,{size:.68})+words(240,switchY+17,'LAN switch','ns-short ns-node-label');
  }
  function message(x1,y1,x2,y2,reply=false) {
    return arrow(x1,y1,x2,y2,reply?'ns-message ns-return':'ns-message');
  }
  function serviceLegend() {
    return '<div class="ns-legend"><span><i class="ns-cable-key"></i>Physical LAN cable</span><span><i class="ns-message-key"></i>Logical application message</span></div>';
  }
  function servicePicture(height, description, body, caption='') {
    return picture(height,description,body,caption)+serviceLegend();
  }
  function reservations(step) {
    const accepted = step > 0;
    let content = lanCables([57,76],[427,76],[242,72],136);
    content += symbol('laptop',57,76,{screen:step===2?'12 ✓':'A'})+symbol('server',242,72)+symbol('laptop',427,76,{screen:'B'});
    content += words(49,108,'Desk A','ns-node-label')+words(332,73,'Server · locker app','ns-short ns-node-label')+words(427,108,'Desk B','ns-node-label');
    content += symbol('file',215,21,{size:.65})+words(291,21,'Locker 12: '+(accepted?'held':'free'),'ns-short');
    if (step===0) content += message(85,65,216,65)+words(148,46,'Reserve 12','ns-short');
    if (step===1) content += arrow(240,47,225,34)+words(324,46,'Update record','ns-short');
    if (step===2) content += message(216,65,85,65,true)+words(148,46,'Confirmed','ns-short');
    return servicePicture(165,['Desk A requests a reservation. The server runs the locker app and holds the shared locker list.','The server updates its shared locker list.','The server replies to A through the LAN.'][step],content);
  }
  function peerRoles(step) {
    const reverse = step === 1, off = step === 2;
    let content = lanCables([68,76],[409,76],null,136);
    content += symbol('laptop',68,76,{screen:'A'})+symbol('laptop',409,76,{off,screen:'B'})+
      words(49,105,'Arun','ns-node-label')+words(426,105,off?'Bea · offline':'Bea','ns-node-label')+
      symbol('file',34,24,{size:.65})+words(89,24,'Fox photo','ns-short')+symbol('file',367,24,{size:.65})+words(425,24,'Owl photo','ns-short');
    if (off) content += link(99,65,378,65,'ns-failed')+fault(342,65)+words(224,45,'Owl unavailable','ns-short');
    else {
      content += message(reverse?378:100,58,reverse?100:378,58)+words(240,42,reverse?'Bea asks for the fox':'Arun asks for the owl','ns-short');
      content += message(reverse?100:378,80,reverse?378:100,80,true)+words(240,96,reverse?'Arun supplies fox photo':'Bea supplies owl photo','ns-short ns-node-label');
    }
    return servicePicture(165,['Arun requests the owl. Bea provides it.','Bea requests the fox. Arun provides it.','Bea is offline. Her file cannot be retrieved.'][step],content);
  }
  function survey(step) {
    if (step === 0) {
      const body = symbol('laptop', 48, 68) + words(48, 109, 'Thin client') +
        arrow(82, 53, 286, 53) + words(184, 34, 'Send two points') +
        arrow(286, 83, 82, 83, 'ns-return') + words(184, 104, 'Distance: 5 km') +
        symbol('server', 337, 65) + words(337, 109, 'Server') +
        symbol('file', 420, 24) + words(420, 58, 'Map') +
        symbol('cpu', 420, 98) + words(420, 133, 'CPU');
      return '<div class="ns-survey-link">' + picture(148, 'The laptop sends two points. The server uses its map and returns 5 km.', body) + '</div>';
    }
    const pair = local => {
      const x = local ? 56 : 232;
      const label = local ? 'Thick client' : 'Thin client';
      const conclusion = local ? 'Local tool still runs' : 'Server cannot reply';
      const body = link(54, 39, 230, 39, 'ns-failed') + fault(142, 39) +
        symbol('laptop', 54, 39) + words(54, 76, label) +
        symbol('server', 231, 38) + words(231, 76, 'Server') +
        symbol('file', x - 23, 112) + symbol('cpu', x + 23, 112) +
        words(x, 145, 'Map + CPU');
      return '<figure><svg viewBox="0 0 290 162" class="ns-svg" role="img" aria-label="' + label +
        ' disconnected. The map and processing are on the ' + (local ? 'laptop' : 'server') + '.">' + body +
        '</svg><figcaption>' + (step === 1 ? 'New distance?' : conclusion) + '</figcaption></figure>';
    };
    return '<div class="ns-pair ns-survey">' + pair(false) + pair(true) + '</div>';
  }
  function provider(server, offline, sent) {
    const peerOff=offline==='peer-b', serverOff=offline==='server';
    const failed=server?serverOff:peerOff;
    const tx=server?241:418, ty=server?44:94;
    let body=lanCables([61,94],[419,94],[241,44],139);
    // Only the dotted overlay changes when the service model changes. All three cables stay connected.
    const endX=server?213:388, endY=server?49:82;
    body+=message(89,82,endX,endY);
    if(sent && !failed) body+=message(endX,endY+12,90,94,true);
    if(failed) body+=fault(89+0.88*(endX-89),82+0.88*(endY-82));
    body+=symbol('laptop',61,94,{screen:sent&&!failed?'✓':'A'})+symbol('server',241,44,{off:serverOff,size:.87})+symbol('laptop',419,94,{screen:'B',off:peerOff});
    body+=words(60,123,'Laptop A','ns-node-label')+words(241,16,serverOff?'Server offline':'Library server','ns-short')+words(419,123,peerOff?'B offline':'Peer B','ns-short ns-node-label');
    body+=`<g data-map-holder="${server?'server':'peer-b'}">` + symbol('file',tx+25,ty-12,{size:.62}) + words(server?322:409,server?35:50,'Only map','ns-short') + '</g>';
    const result=sent?(failed?'Request fails':'Map received'):'Predict the response';
    return servicePicture(167,`The only map is on ${server?'the library server':'Peer B'}. ${result}.`,body,result);
  }
  function cloudResources(step) {
    let body=zone(250,5,226,134,'Provider’s resource pool',true)+symbol('laptop',58,76,{screen:'Shop'})+words(58,113,'Print shop');
    if (step<2) {
      body += [293,337,381,425].map(x=>symbol('cpu',x,72,{size:.77})).join('');
      body += words(360,114,step===0?'4 processors allocated':'4 processors working','ns-short');
      body+=arrow(90,62,240,62)+words(164,45,step===0?'Request capacity':'Send designs','ns-short');
      if(step===1) body+=arrow(240,88,90,88,'ns-return')+words(164,109,'Print files','ns-short');
    } else {
      body+=symbol('storage',332,75,{size:1.35})+symbol('file',390,73,{screen:'File'})+words(360,119,'Remote storage','ns-short')+arrow(90,76,240,76)+words(166,54,'Save files','ns-short');
    }
    return picture(146,'The print shop obtains a specific cloud resource over its network.',body);
  }
  function deployment() {
    const one = (shared) => {
      const heading=shared?'Public cloud':'Private cloud';
      let body=zone(80,8,154,105,shared?'Provider pool':'Dedicated pool',true)+symbol('server',134,66,{size:.95})+symbol('server',188,65,{size:.95});
      if(shared) body+=symbol('laptop',30,40,{screen:'A',size:.8})+symbol('laptop',30,93,{screen:'B',size:.8})+arrow(52,41,103,56)+arrow(52,91,103,75);
      else body+=symbol('laptop',30,66,{screen:'A',size:.8})+arrow(52,65,105,65);
      return `<figure><h2>${heading}</h2><svg viewBox="0 0 242 120" class="ns-svg" role="img" aria-label="${heading}: ${shared?'organisations A and B share provider infrastructure':'the pool serves only organisation A'}.">${body}</svg><figcaption>${shared?'Organisations A and B use one provider’s infrastructure. Each controls access to its files.':'The whole pool serves organisation A. It can be hosted on-site or off-site.'}</figcaption></figure>`;
    };
    return `<div class="ns-pair">${one(true)}${one(false)}</div>`;
  }
  function cloudAccess(remote, outage, checked) {
    const linkDown=outage==='internet', serviceDown=outage==='service';
    let body=zone(3,6,208,153,'Shop LAN')+zone(327,6,150,153,'Provider',true);
    body+=link(46,81,155,52)+link(46,81,155,115,remote?'ns-quiet':'ns-send');
    body+=link(155,52,401,85,linkDown?'ns-failed':remote?'ns-send':'ns-quiet')+words(268,45,'Internet','ns-short');
    if(linkDown) body+=fault(266,67);
    if(checked&&!serviceDown&&!(remote&&linkDown)) body+=remote?arrow(350,78,195,58,'ns-return'):arrow(128,107,76,89,'ns-return');
    body+=symbol('laptop',43,79,{screen:'Desk'})+symbol('gateway',155,50,{size:.8})+symbol('server',158,110,{size:.82,off:!remote&&serviceDown})+symbol('server',402,80,{off:remote&&serviceDown});
    body+=words(43,118,'Desk','ns-short')+words(158,145,'Local server','ns-short')+words(402,124,'Remote server','ns-short');
    const [sx,sy]=remote?[439,72]:[186,100];
    body+=symbol('file',sx,sy,{size:.7})+words(remote?421:169,remote?44:78,'Order file','ns-short');
    if(serviceDown) body+=fault(remote?392:149,remote?66:98);
    return picture(166,`The order is stored on ${remote?'the remote provider':'the shop server'}. ${linkDown?'The internet link is broken.':serviceDown?'The selected service is down.':'Links and service are working.'}`,body);
  }
  function backup(reveal) {
    const moments=[136,277,414];
    const version=(x,y,n)=>symbol('file',x-10,y,{size:.62})+words(x+15,y,'v'+n,'ns-version');
    const body=words(53,67,'Working file','ns-short')+words(53,122,'Backup','ns-short')+
      arrow(111,38,463,38,'ns-time')+moments.map((x,i)=>words(x,17,['14:00','14:10','14:20'][i])+link(x,33,x,44)).join('')+
      version(136,67,2)+version(277,67,3)+fault(414,66)+words(414,88,'Deleted','ns-short')+
      arrow(126,83,126,104)+version(136,123,2)+arrow(177,123,386,123)+words(277,108,'Retained copy','ns-short')+
      (reveal ? version(414,123,2) : words(414,123,'?'));
    return picture(147, 'Backup at 14:00 from v2. Edit to v3 at 14:10. Working file deleted at 14:20.' +
      (reveal ? ' Restore v2.' : ' Which version survives?'), body);
  }
  function hosts() {
    return picture(111,'Laptop A sends a locally addressed frame carrying a packet to laptop B.',symbol('laptop',54,52,{screen:'A'})+symbol('laptop',425,52,{screen:'B'})+arrow(84,59,396,59)+words(54,91,'Sender')+words(425,91,'Recipient')+`<rect x="145" y="23" width="188" height="43" rx="5" class="ns-envelope"/><rect x="221" y="30" width="100" height="29" rx="3" class="ns-chip"/>`+words(182,44,'To B','ns-short')+words(271,44,'Packet','ns-short')+words(241,88,'Frame on the local link','ns-short'));
  }
  window.NetworkDiagrams={symbol,words,workshop,campuses,reservations,peerRoles,survey,provider,cloudResources,deployment,cloudAccess,backup,hosts};
})();
