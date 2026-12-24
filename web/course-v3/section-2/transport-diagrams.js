/* Classroom schematics. All distances and signal shapes are illustrative. */
(() => {
  'use strict';
  const art = {
    desktop: '<rect x="-29" y="-22" width="58" height="37" rx="3"/><path class="screen" d="M-24 -17h48V9h-48Z"/><path d="M-5 15v7h-12v3h34v-3H5v-7"/>',
    tablet: '<rect x="-15" y="-25" width="30" height="50" rx="4"/><rect class="screen" x="-11" y="-19" width="22" height="33"/><circle cx="0" cy="19" r="1.5"/>',
    server: '<rect x="-22" y="-26" width="44" height="52" rx="3"/><path d="M-16 -17h32v7h-32zM-16 -4h32v7h-32zM-16 9h32v7h-32z"/><path class="lights" d="M-12 -13h8m-8 13h8m-8 13h8"/>',
    printer: '<path d="M-16 -22h32v16h-32z"/><rect x="-27" y="-8" width="54" height="26" rx="5"/><path d="M-16 7h32v18h-32zM18 -2h4"/>',
    wap: '<path d="M-30 10q30 -15 60 0v7q-30 8 -60 0z"/><path class="radio" d="M-14 -2q14 -12 28 0m-34 -8q20 -18 40 0m-46 -8q26 -24 52 0"/>',
    adapter: '<rect x="-17" y="-21" width="34" height="42" rx="5"/><path class="screen" d="M-9 -15h18v8h-18z"/><path class="lights" d="M-8 8h3m4 0h3m4 0h3"/>',
    network: '<path d="M-30 0Q-30 -11 -18 -12C-14 -26 5 -26 10 -13Q30 -16 30 0Q30 15 20 15H-17Q-30 15 -30 0Z"/>',
    camera: '<rect x="-29" y="-16" width="58" height="35" rx="4"/><path d="M-17 -16l5 -8h17l5 8"/><circle cx="3" cy="1" r="11"/><circle class="screen" cx="3" cy="1" r="6"/>',
    phone: '<rect x="-15" y="-25" width="30" height="50" rx="5"/><rect class="screen" x="-11" y="-17" width="22" height="32"/><path d="M-3 20h6"/>'
  };
  function device(type, x, y) {
    if (type === 'router') return window.NetworkDiagrams.symbol('router',x,y,{size:32/22});
    return '<g class="tr-device" data-device="'+type+'" transform="translate('+x+' '+y+')">'+art[type]+'</g>';
  }
  function label(x, y, s, type = '') { return '<text x="'+x+'" y="'+y+'" class="'+type+'">'+s+'</text>'; }
  function svg(w, h, alt, content) {
    return '<svg class="tr-drawing" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+content+'</svg>';
  }
  function wire(d) { return '<path class="tr-wire" d="'+d+'"/>'; }
  function arrow(d, reverse = false, pathLength) {
    const length = pathLength ? ' pathLength="'+pathLength+'"' : '';
    return '<path class="tr-arrow'+(reverse?' return':'')+'" marker-end="url(#tr-'+(reverse?'return':'forward')+')"'+length+' d="'+d+'"/>';
  }
  const markers = '<defs><marker id="tr-forward" viewBox="0 0 10 10" markerWidth="4" markerHeight="4" refX="10" refY="5" orient="auto"><path fill="#137454" d="M0 0L10 5 0 10Z"/></marker><marker id="tr-return" viewBox="0 0 10 10" markerWidth="4" markerHeight="4" refX="10" refY="5" orient="auto"><path fill="#965026" d="M0 0L10 5 0 10Z"/></marker></defs>';

  // Fit whole cycles between the two device edges. The link carries traffic both ways.
  function radioLink(left, right, y, cycles, amplitude) {
    const half = (right - left) / (2 * cycles);
    const wave = `q${half/2} -${2*amplitude} ${half} 0t${half} 0`;
    return `<path class="tr-radio-link" d="M${left} ${y}${wave.repeat(cycles)}"/>`;
  }

  // The two illustrations share a 1100 × 619 coordinate system. Keep the dishes visible at each end.
  function radioPath(relay) {
    const beams = relay ? [
      [115,392,519,126,186,178,'Uplink'],
      [580,128,790,437,490,353,'Downlink']
    ] : [[185,261,914,264,550,183,'Clear line of sight']];
    const annotations = relay
      ? '<path class="tr-leader" d="M890 210L830 260"/>' + label(890,173,'Separate link','tr-separate-link')
      : label(175,121,'Transmitter') + label(925,121,'Receiver');
    return '<svg class="tr-beams" viewBox="0 0 1100 619" aria-hidden="true">' +
      '<defs><marker id="tr-direction" viewBox="0 0 60 52" markerUnits="userSpaceOnUse" markerWidth="60" markerHeight="52" refX="30" refY="26" orient="auto">' +
      '<path fill="#154c3e" stroke="white" stroke-width="4" d="M4 4L55 26 4 48Z"/></marker></defs>' +
      beams.map(([x1,y1,x2,y2,tx,ty,name]) => {
        const points = `${x1},${y1} ${(x1+x2)/2},${(y1+y2)/2} ${x2},${y2}`;
        // Fit whole dashes to each hop so both antennas meet a painted segment.
        const dash = 22, gap = 10;
        const repeats = Math.round((Math.hypot(x2-x1,y2-y1) - dash) / (dash + gap));
        const length = repeats * (dash + gap) + dash;
        return `<polyline points="${points}" class="tr-halo"/><polyline points="${points}" class="tr-beam" pathLength="${length}" stroke-dasharray="${dash} ${gap}" marker-mid="url(#tr-direction)"/>` +
          label(tx,ty,name);
      }).join('') + annotations + '</svg>';
  }

  function wifi() {
    return svg(510,162,'The tablet is inside the access point’s approximate Wi-Fi coverage. They exchange radio signals. A cable connects the access point to the file server.',
      '<ellipse class="tr-coverage" cx="177" cy="81" rx="172" ry="77"/>' +
      radioLink(72,237,81,3,10) + wire('M297 81H441') +
      device('tablet',57,68) + device('wap',267,68) + device('server',463,68) +
      label(177,24,'Wi-Fi coverage') + label(155,53,'Radio') + label(383,58,'Cable') +
      label(61,116,'Tablet') + label(256,116,'Access point') + label(462,116,'Server'));
  }

  function shopLan() {
    const scanner = '<g class="tr-device" transform="translate(59 44)"><path d="M-26 5h52l-5 9h-45zM-24 2l14-16 31 10-2 6z"/><path class="lights" d="M12 9h6"/></g>';
    const networkSwitch = '<g class="tr-device" transform="translate(293 46)"><rect x="-33" y="-13" width="66" height="26" rx="4"/><path d="M-25 -3h9v7h-9zM-11 -3h9v7h-9zM3 -3h9v7H3zM17 -3h9v7h-9z"/></g>';
    return svg(520,166,'The fixed scanner plugs directly into the switch. The handheld reaches the same switch through a wireless access point. Both can reach the stock server.',
      wire('M85 49H260') + wire('M326 46H444') + wire('M287 59V115H214') +
      radioLink(73,154,115,2,7) +
      scanner + networkSwitch + device('server',466,45) + device('tablet',58,109) + device('wap',184,102) +
      label(73,16,'Fixed scanner') + label(184,27,'Ethernet') + label(293,16,'Switch') + label(450,94,'Stock server') +
      label(58,152,'Handheld') + label(115,90,'Wi-Fi') + label(184,152,'Access point'));
  }

  const macs = ['A','C','B'];
  const nodeX = [57,221,385];
  const portX = [172,221,270];
  const nodeBottom = [73,73,74];
  // Markers use the arrow tip as their reference, so traces end exactly where cables do.
  const portPath = i => 'M'+nodeX[i]+' '+nodeBottom[i]+'V105H'+portX[i]+'V139';
  const returnPaths = nodeX.map((x,i) => 'M'+portX[i]+' 139V105H'+x+'V'+nodeBottom[i]);
  function ethernetStrip(fields, selected, addressesOnly = false) {
    const cells = addressesOnly ? fields.slice(0, 2) : fields;
    const label = addressesOnly ? 'Ethernet header MAC addresses' : 'Ethernet II frame in transmission order';
    return '<div class="' + (addressesOnly ? 'tr-envelope' : 'tr-fields') + '" role="group" aria-label="' + label + '">' +
      cells.map(({name, value, bytes}) =>
        '<span' + (name === selected ? ' class="tr-selected" aria-current="true"' : '') + '>' +
        name + ' <b>' + value + '</b>' + (addressesOnly ? '' : ' <small>' + bytes + ' bytes</small>') + '</span>'
      ).join('') + '</div>';
  }

  function switchDiagram(source, target, table, focus, outgoing = []) {
    function portState(mac) {
      if (focus === 'in' && mac === source) return 'receiving';
      if (outgoing.includes(mac)) return 'sending';
      return 'idle';
    }
    const chassis = '<rect class="tr-metal" x="124" y="142" width="194" height="45" rx="5"/>'+
      portX.map((x,i)=>'<rect class="tr-port" data-port="'+(i+1)+'" data-state="'+portState(macs[i])+'" x="'+(x-14)+'" y="139" width="28" height="16" rx="1"/>'+label(x,174,'P'+(i+1))).join('');
    const paths = portX.map((_,i)=>wire(portPath(i))).join('');
    const traces = focus === 'in' ? arrow(portPath(macs.indexOf(source))) :
      focus === 'out' ? outgoing.map(key=>'<g data-outgoing-port="'+(macs.indexOf(key)+1)+'">'+arrow(returnPaths[macs.indexOf(key)],true)+'</g>').join('') : '';
    const endpoints = ['desktop','desktop','server'].map((kind,i)=>device(kind,nodeX[i],48)+label(nodeX[i],12,'MAC '+macs[i])).join('');
    const selectedField = focus === 'in' ? 'Source MAC' : focus === 'out' ? 'Destination MAC' : '';
    const header = ethernetStrip(window.Section2Models.ethernetFields(source, target), selectedField, true);
    const rows = macs.map((key,i) => {
      const known = table.includes(key);
      const selected = known && ((focus === 'in' && source === key) || (focus === 'out' && target === key));
      return '<tr'+(selected?' class="tr-match"':'')+'><th scope="row">P'+(i+1)+'</th><td>'+(known?key:'—')+'</td></tr>';
    }).join('');
    const action = focus === 'in' ? 'Frame from ' + source + ' enters P' + (macs.indexOf(source)+1) + '.'
      : focus === 'out' ? 'The switch forwards to ' + outgoing.join(' and ') + '.' : 'No port is active.';
    return '<div class="tr-switch-board">'+svg(442,224,'A connects to port 1, C to port 2 and B to port 3 on the same switch. '+action,markers+paths+traces+chassis+endpoints+label(221,210,'Switch'))+
      '<div class="tr-side">'+header+'<table aria-label="Learned MAC addresses"><thead><tr><th>Port</th><th>Learned MAC</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
  }
  function switchFrames() {
    // In this three-port LAN each MAC stays on its indicated port for the whole example.
    const table = new Map();
    const frames = [];
    function show(source, dest, focus, note, output = []) {
      frames.push({html:switchDiagram(source,dest,[...table.keys()],focus,output),note});
    }
    function receive(source,dest,reason) {
      table.set(source,macs.indexOf(source)+1);
      show(source,dest,'in',reason);
    }
    function forward(source,dest,reason) {
      const ports = table.has(dest) ? [dest] : macs.filter(key=>key!==source);
      show(source,dest,'out',reason,ports);
    }
    show('A','B','none','A sends a unicast frame, addressed to B alone. Watch both address fields. The switch has not learned any addresses yet.');
    receive('A','B','The frame enters port 1. Read its source MAC. The switch learns A on port 1. Can it already locate B?');
    forward('A','B','B is unknown, so the switch floods this frame to ports 2 and 3. B accepts it. C sees a different destination MAC and discards it.');
    receive('B','A','B replies on port 3. The switch learns B from the new source field. Its table already places destination A on port 1.');
    forward('B','A','The switch sends the reply through port 1 only. The link to C carries no copy.');
    show('A','B','none','A sends to B again. The devices and cables are unchanged. Will C receive another copy? Predict the outgoing port before advancing.');
    receive('A','B','A’s new frame enters port 1. Its source entry is unchanged. This time the destination lookup finds B on port 3.');
    forward('A','B','Only port 3 carries the frame to B. Port 2 stays idle. B’s earlier reply taught the switch where to send this second frame.');
    return frames;
  }

  function port(x, y, state = 'idle') {
    return `<rect class="tr-port" data-state="${state}" x="${x-6}" y="${y-5}" width="12" height="10"/>`;
  }
  function star() {
    return svg(540,204,'One cable runs from each workstation, file server, printer and router to the switch. The router connects to another network.',
      wire('M75 60H176V86H209')+wire('M68 151H176V108H209')+wire('M315 86H339V55H372')+
      wire('M315 108H339V154H381')+wire('M445 154H470')+
      '<rect class="tr-metal" x="212" y="76" width="100" height="42" rx="4"/>'+
      [86,108].flatMap(y=>[215,309].map(x=>port(x,y))).join('')+
      device('desktop',46,54)+device('server',46,149)+device('printer',399,44)+device('router',413,154)+device('network',500,154)+
      label(52,100,'Desktop')+label(56,191,'File server')+label(262,145,'Switch')+label(399,91,'Printer')+label(413,191,'Router')+label(500,191,'WAN'));
  }

  function powerline() {
    return svg(500,102,'A PC and a server each connect by Ethernet to a powerline adapter. The two adapters communicate over the building’s electrical wiring.',
      wire('M64 49H131') + wire('M165 49H335') + wire('M369 49H443') +
      device('desktop',35,49) + device('adapter',148,49) + device('adapter',352,49) + device('server',465,49) +
      label(96,13,'Ethernet') + label(250,13,'Power line') + label(405,13,'Ethernet') +
      label(35,88,'PC') + label(148,88,'Adapter') + label(352,88,'Adapter') + label(460,88,'Server'));
  }

  function bridge(cross) {
    // B sees every frame on the shared segment. Only the bridge can send a copy through port 2.
    const left = 'M44 76V112H202', branch = 'M140 112V76', right = 'M340 112H436V76';
    const description = cross ? 'B ignores the frame for C. The bridge forwards it from port 1 through port 2 to C.'
      : 'B accepts the frame from A on the shared segment. The bridge filters it at port 1. Port 2 stays idle.';
    return svg(480,164,description,
      markers + wire(left) + wire(branch) + wire(right) +
      device('desktop',44,51) + device('desktop',140,51) + device('desktop',436,51) +
      label(44,14,'A sends') + label(140,14,cross ? 'B ignores' : 'B accepts') + label(425,14,cross ? 'C accepts' : 'C idle') +
      '<rect class="tr-metal" x="208" y="83" width="126" height="56" rx="5"/>' +
      label(271,99,'Bridge') + label(271,123,cross ? 'Forwarded' : 'Filtered',cross ? '' : 'tr-stop') +
      port(208,112,'receiving') + port(334,112,cross ? 'sending' : 'idle') +
      label(208,65,'Port 1') + label(334,65,'Port 2') +
      arrow(left) + arrow(branch) + '<circle class="tr-port" cx="140" cy="112" r="4"/>' +
      (cross ? arrow(right,true) : '') + label(102,148,'Shared segment') + label(406,148,'Other segment'));
  }
  function pulse(x, base, amplitude) {
    return 'M'+x+' '+base+'h9v-'+amplitude+'h13v'+amplitude+'h11v-'+amplitude+'h13v'+amplitude+'h9';
  }
  function repeater() {
    return svg(542,147,'Reference pulses at the source, smaller pulses after a cable run, and restored pulses after the repeater.',
      wire('M18 82H242')+wire('M348 82H523')+'<rect class="tr-metal" x="242" y="60" width="106" height="50" rx="6"/>'+label(295,86,'Repeater')+
      '<path class="tr-wave" d="'+pulse(28,82,33)+'"/><path class="tr-wave" d="'+pulse(151,82,11)+'"/><path class="tr-wave" d="'+pulse(405,82,33)+'"/>'+
      label(60,23,'Sent')+label(173,52,'Weakened')+label(435,23,'Regenerated')+label(271,136,'Signal level along a cable • illustrative'));
  }

  function router(side, chosen) {
    const west = side === 'west';
    const links = ['M66 49H197','M273 49H413'];
    const direction = west ? links : ['M413 49H273','M197 49H66'];
    const exit = chosen ? 'sending' : 'idle';
    const description = 'A packet enters interface ' + (west ? 'W' : 'E') +
      (chosen ? ' and leaves through ' + (west ? 'E.' : 'W.') : '. Which interface should it leave by?');
    return svg(470,116,description,
      markers + links.map(wire).join('') + device('desktop',37,49) + device('router',235,49) + device('server',435,49) +
      port(203,49,west ? 'receiving' : exit) + port(267,49,west ? exit : 'receiving') +
      arrow(direction[0],false,100) + (chosen ? arrow(direction[1],true,130) : '') +
      label(203,18,'W') + label(267,18,'E') + label(65,97,'West LAN') + label(235,97,'Router') + label(410,97,'East LAN'));
  }

  function routerPanel(sourceSide, chosen) {
    const dest = sourceSide==='west'?'10.2.0.7':'10.1.0.9';
    const rows = ['West','East'].map((name,i) => {
      const active = chosen && ((i===1) === (sourceSide==='west'));
      return '<tr'+(active?' class="tr-match"':'')+'><td>10.'+(i+1)+'.0.0/24</td><td>'+name+' • '+name[0]+'</td></tr>';
    }).join('');
    return '<div class="tr-router-board">'+router(sourceSide,chosen)+'<div class="tr-side"><p>Destination IP <b>'+dest+'</b></p><table aria-label="Simplified routing table"><thead><tr><th>Network</th><th>Send via</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
  }

  function collisionStates(timing, backoff) {
    const trace = window.Section2Models.ethernetTrace({ mode:'shared', timing, backoff });
    return trace.flatMap((state, modelStep) => {
      const event = (name, left, right, wave, note = state.why) => ({name,left,right,wave,note,modelStep});
      if (state.slots) {
        const wait = state.slots.map(n=>'Wait '+n+' '+(n===1?'slot':'slots'));
        return {...event('Choose random delays',wait[0],wait[1],'wait',state.why+' Who can retry first?'),slots:state.slots};
      }
      if (state.jam) return event('Detect and jam','Jam → stop','Jam → stop','jam',state.line+' '+state.why);
      if (state.recovered === true) return [
        event('A retries first','Idle → send','Still waiting','a-short','A senses the cable again. Even with a zero-slot delay, A must wait for the required gap before sending.'),
        event('B defers','Sending','Busy → defer','a-full',state.line),
        event('B retries','Finished','Idle → send','b-full')
      ];
      if (state.recovered === false) return [
        event('Retry together','Idle → retry','Idle → retry','retry','Both chose zero slots. Here both sense idle and retry together after the required gap.'),
        event('Another collision','Detected','Detected','detected',state.line+' '+state.why)
      ];
      if (state.collision) return [
        event('B starts too','Sending','Idle → send','both-short',state.line+' Both arrows show signals on the same cable.'),
        event('Signals overlap','Sending','Sending','overlap','The signals overlap in the shaded area. A checks for collisions only while sending. What if B’s signal reaches A after A finishes?')
      ];
      if (state.collision === false) {
        if (state.active[0]===2) return event('B gets a turn','Finished','Idle → send','b-full',state.line+' No collision means no backoff.');
        return event('B senses busy','Sending','Defers','a-full',state.why+' B waits.');
      }
      if (state.active.includes(0)) return event('A starts','Sending','Waiting','a-short','The arrow tip marks the front of A’s signal. It has not reached B. What would B sense now?');
      return event('Sense the carrier','Senses idle','Waiting','idle',state.line+' A listens before sending.');
    });
  }

  function collisionDrawing(state) {
    // One cable. Offset the two signal traces so neither covers the other’s arrowhead.
    const a = 76, b = 428, lead = 96;
    const [fromA, fromB] = {
      'a-short': [lead, 0], 'a-full': [b-a, 0], 'b-full': [0, b-a],
      'both-short': [lead+64, 64], overlap: [lead+180, 180],
      retry: [lead, lead], detected: [b-a, b-a]
    }[state.wave] || [0, 0];
    const frontA = a + fromA, frontB = b - fromB;
    let caption = 'Shared half-duplex cable';
    let zone = '', signal = '';
    if (frontA > frontB) {
      caption = 'Collision on one cable';
      zone = `<rect class="tr-overlap" x="${frontB}" y="38" width="${frontA-frontB}" height="52" rx="3"/>`;
      signal = `<path class="tr-burst" transform="translate(${(frontA+frontB)/2} 64)" d="M0 -10l4 6 7 -2 -4 6 4 6 -8 -2 -3 6 -3 -6 -8 2 4 -6 -4 -6 8 2Z"/>`;
    }
    // Leave the last part of each stroke under the marker so its point stays sharp.
    if (fromA) signal += arrow('M'+a+' 50H'+frontA,false,100);
    if (fromB) signal += arrow('M'+b+' 78H'+frontB,true,Math.round(fromB/10)*10);
    if (state.wave === 'jam') {
      // A started first, so B detects first and its jam has travelled further.
      caption = 'Jam signals';
      signal = '<g class="tr-jam">' +
        arrow('M'+a+' 50h16l6 -7 10 14 10 -14 10 14 6 -7H'+(a+96),false,100) +
        arrow('M'+b+' 78h-16l-6 -7 -10 14 -10 -14 -10 14 -6 -7H'+(b-96-lead),true,100) + '</g>';
    }
    if (state.slots) {
      caption = 'Random backoff';
      signal = state.slots.map((n,i) => {
        const x = i===0 ? 139 : 365;
        return '<circle class="tr-clock" cx="'+x+'" cy="44" r="13"/><path class="tr-clock-hand" d="M'+x+' 34v10'+(n?'h8':'')+'"/>';
      }).join('');
    }
    const description = 'A and B on one shared half-duplex cable. '+state.name+'. A: '+state.left+'. B: '+state.right+'.';
    const svgImage = svg(504,99,description,
      markers+zone+wire('M'+a+' 64H'+b)+signal+device('desktop',a-29,60)+device('desktop',b+29,60)+
      label(a-29,16,'A')+label(b+29,16,'B')+label(252,16,caption,'tr-secondary'));
    return '<div class="tr-channel">'+svgImage+'<div class="tr-stations"><span>A · '+state.left+'</span><span>B · '+state.right+'</span></div></div>';
  }

  function bufferDiagram(arrived, used, level, limit = 48) {
    const amounts = [
      ['before', 'Before', 'Buffer at start', level - arrived + used],
      ['incoming', 'In (+)', 'Data received', arrived],
      ['played', 'Played (−)', 'Data played', used],
      ['tr-storage', 'After', 'Buffer at end', level]
    ];
    const headings = amounts.map(([,title]) => '<th scope="col">'+title+'</th>').join('');
    const cells = amounts.map(([kind,title,name,value]) => {
      const amount = value+' Mbit';
      return '<td class="'+kind+'"><span aria-hidden="true">'+title+'</span><b>'+amount+(kind==='tr-storage'?' stored':'')+'</b>'+
        '<div class="tr-level-track" role="meter" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="'+limit+
        '" aria-valuenow="'+value+'" aria-valuetext="'+amount+'"><div style="width:'+100*value/limit+'%"></div></div></td>';
    }).join('');
    return '<table class="tr-buffer-ledger"><caption>Buffer account · bar scale 0–'+limit+' Mbit</caption>'+
      '<thead><tr>'+headings+'</tr></thead><tbody><tr>'+cells+'</tr></tbody></table>';
  }

  function mediaDelivery(live, stage) {
    // Each step traces one segment's route. The panel shows the receiver after that transfer.
    const {sent, delivered, playing} = [
      {sent:'A', delivered:'', playing:''},
      {sent:'', delivered:'A', playing:''},
      {sent:'B', delivered:'B', playing:'A'}
    ][stage];
    const source = live ? 'Camera' : 'File server';
    const middle = live ? 'Media server' : 'Network';
    const send = sent && (live ? 'Upload ' : 'Send ') + sent;
    const deliver = delivered && (live ? 'Relay ' : 'Deliver ') + delivered;
    const link = (start, end, action) => {
      const path = 'M'+start+' 42H'+end;
      return wire(path) + (action ? arrow(path,false,100) + label((start+end)/2,21,action,'tr-transfer') : '');
    };
    const description = [sent && source,send,middle,deliver,delivered && 'Player'].filter(Boolean).join(' → ');
    const diagram = svg(500,100,description,
      markers + link(live?91:84, live?228:220, send) + link(live?272:280,425,deliver) +
      device(live?'camera':'server',62,42) + device(live?'server':'network',250,42) + device('phone',440,42) +
      label(62,84,source) + label(250,84,middle) + label(440,84,'Player'));
    return '<div class="tr-media-flow">'+diagram+'<div class="tr-receiver" role="group" aria-label="At the player">'+
      '<span>Receiver buffer <b>'+(delivered||'Empty')+'</b></span><span>Now playing <b>'+(playing||'Waiting')+'</b></span></div></div>';
  }
  window.TransportDiagrams = { device, radioPath, wifi, shopLan, star, ethernetStrip, switchFrames, powerline, bridge, repeater, routerPanel, collisionStates, collisionDrawing, bufferDiagram, mediaDelivery };
})();
