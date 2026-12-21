/* Classroom schematics. All distances and signal shapes are illustrative. */
(() => {
  'use strict';
  const art = {
    desktop: '<rect x="-29" y="-22" width="58" height="37" rx="3"/><path class="screen" d="M-24 -17h48V9h-48Z"/><path d="M-5 15v7h-12v3h34v-3H5v-7"/>',
    tablet: '<rect x="-15" y="-25" width="30" height="50" rx="4"/><rect class="screen" x="-11" y="-19" width="22" height="33"/><circle cx="0" cy="19" r="1.5"/>',
    server: '<rect x="-22" y="-26" width="44" height="52" rx="3"/><path d="M-16 -17h32v7h-32zM-16 -4h32v7h-32zM-16 9h32v7h-32z"/><path class="lights" d="M-12 -13h8m-8 13h8m-8 13h8"/>',
    printer: '<path d="M-16 -22h32v16h-32z"/><rect x="-27" y="-8" width="54" height="26" rx="5"/><path d="M-16 7h32v18h-32zM18 -2h4"/>',
    wap: '<path d="M-30 10q30 -15 60 0v7q-30 8 -60 0z"/><path class="radio" d="M-14 -2q14 -12 28 0m-34 -8q20 -18 40 0m-46 -8q26 -24 52 0"/>',
    router: '<rect x="-32" y="-15" width="64" height="31" rx="5"/><path d="M-22 1h18m-6 -7 7 7 -7 7m33 -7H5m6 -7 -7 7 7 7"/>',
    camera: '<rect x="-29" y="-16" width="58" height="35" rx="4"/><path d="M-17 -16l5 -8h17l5 8"/><circle cx="3" cy="1" r="11"/><circle class="screen" cx="3" cy="1" r="6"/>',
    phone: '<rect x="-15" y="-25" width="30" height="50" rx="5"/><rect class="screen" x="-11" y="-17" width="22" height="32"/><path d="M-3 20h6"/>'
  };
  function device(type, x, y) { return '<g class="tr-device" transform="translate('+x+' '+y+')">'+art[type]+'</g>'; }
  function label(x, y, s, type = '') { return '<text x="'+x+'" y="'+y+'" class="'+type+'">'+s+'</text>'; }
  function svg(w, h, alt, content) {
    return '<svg class="tr-drawing" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+content+'</svg>';
  }
  function wire(d) { return '<path class="tr-wire" d="'+d+'"/>'; }
  function arrow(d, reverse = false) {
    return '<path class="tr-arrow'+(reverse?' return':'')+'" marker-end="url(#tr-'+(reverse?'return':'forward')+')" d="'+d+'"/>';
  }
  const markers = '<defs><marker id="tr-forward" viewBox="0 0 10 10" markerWidth="4" markerHeight="4" refX="8" refY="5" orient="auto"><path fill="#137454" d="M0 0L10 5 0 10Z"/></marker><marker id="tr-return" viewBox="0 0 10 10" markerWidth="4" markerHeight="4" refX="8" refY="5" orient="auto"><path fill="#965026" d="M0 0L10 5 0 10Z"/></marker></defs>';

  function wifi() {
    return svg(555,123,'A tablet exchanges radio signals with an access point. A cable links the access point to the file server.',
      device('tablet',55,46)+device('wap',284,46)+device('server',498,46)+
      '<path class="tr-radio-link" d="M85 52q14 -24 28 0t28 0t28 0t28 0t28 0"/>'+
      wire('M315 59H474')+label(159,27,'Radio')+label(396,43,'Cable')+
      label(55,100,'Tablet')+label(282,100,'Access point')+label(498,100,'Server'));
  }

  function shopLan() {
    const scanner = '<g class="tr-device" transform="translate(59 44)"><path d="M-26 5h52l-5 9h-45zM-24 2l14-16 31 10-2 6z"/><path class="lights" d="M12 9h6"/></g>';
    const networkSwitch = '<g class="tr-device" transform="translate(293 46)"><rect x="-33" y="-13" width="66" height="26" rx="4"/><path d="M-25 -3h9v7h-9zM-11 -3h9v7h-9zM3 -3h9v7H3zM17 -3h9v7h-9z"/></g>';
    return svg(520,150,'The fixed scanner plugs directly into the switch. The handheld reaches the same switch through a wireless access point. Both can reach the stock server.',
      wire('M86 46H260 M326 46H440 M287 60V105H213') +
      '<path class="tr-radio-link" d="M83 111q9 -14 18 0t18 0t18 0t18 0"/>' +
      scanner + networkSwitch + device('server',466,45) + device('tablet',58,109) + device('wap',184,102) +
      label(59,22,'Fixed scanner') + label(176,39,'Ethernet') + label(294,22,'Switch') + label(465,91,'Stock server') +
      label(57,149,'Handheld') + label(120,93,'Wi-Fi') + label(194,142,'Access point'));
  }

  const macs = ['A','C','B'];
  const nodeX = [57,221,385];
  const portX = [172,221,270];
  const portPaths = nodeX.map((x,i) => 'M'+x+' 77V105H'+portX[i]+'V136');
  const returnPaths = nodeX.map((x,i) => 'M'+portX[i]+' 134V105H'+x+'V78');
  function switchDiagram(source, target, table, focus, outgoing = []) {
    function portState(mac) {
      if (focus === 'in' && mac === source) return 'receiving';
      if (outgoing.includes(mac)) return 'sending';
      return 'idle';
    }
    const chassis = '<rect class="tr-metal" x="124" y="142" width="194" height="45" rx="5"/>'+
      portX.map((x,i)=>'<rect class="tr-port" data-port="'+(i+1)+'" data-state="'+portState(macs[i])+'" x="'+(x-14)+'" y="139" width="28" height="16" rx="1"/>'+label(x,174,'P'+(i+1))).join('');
    const paths = portPaths.map(wire).join('');
    const traces = focus === 'in' ? arrow(portPaths[macs.indexOf(source)]) :
      focus === 'out' ? outgoing.map(key=>'<g data-outgoing-port="'+(macs.indexOf(key)+1)+'">'+arrow(returnPaths[macs.indexOf(key)],true)+'</g>').join('') : '';
    const endpoints = ['desktop','desktop','server'].map((kind,i)=>device(kind,nodeX[i],48)+label(nodeX[i],12,'MAC '+macs[i])).join('');
    const header = '<div class="tr-envelope"><span>Source <b>'+source+'</b></span><span>Destination <b>'+target+'</b></span></div>';
    const rows = macs.map((key,i) => {
      const known = table.includes(key);
      const selected = known && ((focus === 'in' && source === key) || (focus === 'out' && target === key));
      return '<tr'+(selected?' class="tr-match"':'')+'><th scope="row">P'+(i+1)+'</th><td>'+(known?key:'—')+'</td></tr>';
    }).join('');
    return '<div class="tr-switch-board">'+svg(442,217,'A connects to port 1, C to port 2 and B to port 3 on the same switch.',markers+paths+traces+chassis+endpoints+label(221,210,'Switch'))+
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

  function star() {
    return svg(540,204,'One cable runs from each workstation, file server, printer and router to the switch. The router connects to another network.',
      wire('M67 60H245V81 M67 151H230V109 M306 87H385V55 M306 111H355V154H383 M447 154H504')+
      '<rect class="tr-metal" x="212" y="76" width="100" height="42" rx="4"/>'+
      [224,242,260,278].map(x=>'<rect class="tr-port" x="'+x+'" y="91" width="13" height="9"/>').join('')+
      device('desktop',46,54)+device('server',46,149)+device('printer',399,44)+device('router',413,154)+
      label(57,100,'Desktop')+label(56,195,'File server')+label(260,145,'Switch')+label(403,91,'Printer')+label(410,192,'Router')+label(515,143,'WAN'));
  }

  function bridge(cross) {
    const endpoints = device('desktop',39,42)+device('desktop',129,42)+device('desktop',390,42);
    const cables = wire('M39 67V87H129V67 M129 87H194 M259 87H390V67');
    const transfer = arrow('M39 72V87H182')+(cross?arrow('M272 87H390V71',true):
      '<g class="tr-stop"><path d="M271 74v26"/><path d="M266 76l10 8m-10 1 10 8"/></g>');
    return svg(438,132,cross?'The bridge forwards A to C across from port 1 to port 2.':'A to B remains on the left segment. The bridge filters the frame at port 1.',
      markers+endpoints+cables+transfer+'<rect class="tr-metal" x="188" y="64" width="77" height="45" rx="5"/>'+label(226,86,'Bridge')+
      label(39,10,'A')+label(129,10,'B')+label(390,10,'C')+label(102,123,'Port 1 · A and B')+label(360,123,'Port 2 · C'));
  }
  function pulse(x, base, amplitude) {
    return 'M'+x+' '+base+'h9v-'+amplitude+'h13v'+amplitude+'h11v-'+amplitude+'h13v'+amplitude+'h9';
  }
  function repeater() {
    return svg(542,147,'Reference pulses at the source, smaller pulses after a cable run, and restored pulses after the repeater.',
      wire('M18 84H523')+'<rect class="tr-metal" x="242" y="60" width="106" height="50" rx="6"/>'+label(295,86,'Repeater')+
      '<path class="tr-wave" d="'+pulse(28,82,33)+'"/><path class="tr-wave" d="'+pulse(151,82,11)+'"/><path class="tr-wave" d="'+pulse(405,82,33)+'"/>'+
      label(60,23,'Sent')+label(173,52,'Weakened')+label(435,23,'Regenerated')+label(271,136,'Signal level along a cable • illustrative'));
  }

  function router(side, chosen) {
    const inbound = side==='west' ? 'M71 49H189' : 'M398 49H281';
    const outbound = side==='west' ? 'M280 49H399' : 'M187 49H71';
    return svg(470,111,'A router joins two networks with separate interfaces W and E.',
      markers+wire('M65 49H409')+arrow(inbound)+(chosen?arrow(outbound,true):'')+device('desktop',37,49)+device('router',235,49)+device('server',435,49)+
      label(163,26,'W')+label(306,26,'E')+label(65,98,'West LAN')+label(235,98,'Router')+label(410,98,'East LAN'));
  }

  function routerPanel(sourceSide, chosen) {
    const dest = sourceSide==='west'?'10.2.0.7':'10.1.0.9';
    const rows = ['West','East'].map((name,i) => {
      const active = chosen && ((i===1) === (sourceSide==='west'));
      return '<tr'+(active?' class="tr-match"':'')+'><td>10.'+(i+1)+'.0.x</td><td>'+name+' • '+name[0]+'</td></tr>';
    }).join('');
    return '<div class="tr-router-board">'+router(sourceSide,chosen)+'<div class="tr-side"><p>Destination IP <b>'+dest+'</b></p><table aria-label="Simplified routing table"><thead><tr><th>Network</th><th>Send via</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
  }

  function collisionStates(timing, backoff) {
    const trace = window.Section2Models.ethernetTrace({ mode:'shared', timing, backoff });
    return trace.flatMap((state, modelStep) => {
      const event = (name, left, right, wave, note = state.why) => ({name,left,right,wave,note,modelStep});
      if (state.slots) {
        const wait = state.slots.map(n=>'Wait '+n+' '+(n===1?'slot':'slots'));
        return {...event('Choose random delays',wait[0],wait[1],'wait',state.why+' A slot is a unit of waiting time. Predict the next attempt.'),slots:state.slots};
      }
      if (state.jam) return event('Detect and jam','Jam, then stop','Jam, then stop','jam',state.line+' '+state.why);
      if (state.recovered === true) return [
        event('A retries first','Sense idle → send','Still waiting','a-short','A senses again. After the required gap it can transmit. B’s longer delay has not yet ended.'),
        event('B defers','Transmitting','Sense busy','a-full',state.line),
        event('B retries','Finished','Sense idle → send','b-full')
      ];
      if (state.recovered === false) return [
        event('Retry together','Retry','Retry','both-short','Both delays end together. Both can sense idle and try again.'),
        event('Another overlap','Detect again','Detect again','overlap',state.line+' '+state.why)
      ];
      if (state.collision) return [
        event('B starts too','Transmitting','Sensed idle','both-short',state.line+' B starts sending left along the same cable.'),
        event('Signals overlap','Transmitting','Transmitting','overlap','The signals overlap. Collision information takes time to travel. On a longer cable, what if A finished transmitting before it arrived?')
      ];
      if (state.collision === false) {
        if (state.active[0]===2) return event('B gets a turn','A finished','Sending','b-full',state.line);
        return event('B senses busy','Transmitting','Defers','a-full',state.why+' B waits.');
      }
      if (state.active.includes(0)) return event('A starts','Transmitting','Waiting','a-short','A’s signal is travelling right. Its leading edge has not reached B.');
      return event('Sense the carrier','Sense idle','Waiting','idle',state.line+' A listens before sending.');
    });
  }
  function collisionDrawing(state) {
    const left = { 'a-short':180, 'a-full':426, 'both-short':187, overlap:303, jam:291 }[state.wave];
    const right = { 'b-full':79, 'both-short':324, overlap:211, jam:221 }[state.wave];
    const overlap = state.wave==='overlap'||state.wave==='jam';
    let signal='';
    if (left) signal+=arrow('M78 68H'+left);
    if (right) signal+=arrow('M425 68H'+right,true);
    if (state.wave==='jam') signal = '<path class="tr-jam" d="M75 68h16l5 -8 8 16 8 -16 8 16 8 -8h49m248 0h-16l-5 -8 -8 16 -8 -16 -8 16 -8 -8h-49"/>'+label(251,51,'Jam signal');
    if (overlap && state.wave!=='jam') signal+='<path class="tr-burst" d="M253 48l5 11 13 -5 -6 12 10 6 -14 2 -2 12 -7 -10 -11 7 4 -13 -10 -4 13 -4z"/>';
    if (state.slots) {
      signal += state.slots.map((n,i) => {
        const x=i===0?148:352;
        return '<circle class="tr-clock" cx="'+x+'" cy="43" r="15"/><path class="tr-clock-hand" d="M'+x+' 32v11h'+(n?9:0)+'"/>'+label(x,89,n+' '+(n===1?'slot':'slots'));
      }).join('');
    }
    const svgImage=svg(502,95,'A and B on one shared half-duplex cable. '+state.name+'. A: '+state.left+'. B: '+state.right+'.',
      markers+wire('M49 55V68H454V55')+signal+device('desktop',46,40)+device('desktop',455,40)+label(46,89,'A')+label(455,89,'B')+
      label(251,20,'Shared Ethernet cable','tr-secondary'));
    return '<div class="tr-channel">'+svgImage+'<div class="tr-stations"><span>A · '+state.left+'</span><span>B · '+state.right+'</span></div></div>';
  }

  function bufferDiagram(arrived, used, level, limit = 48) {
    const before = level - arrived + used;
    const cell = (kind, value) => '<td class="'+kind+'"><b>'+value+(kind==='tr-storage'?' Mbit stored':' Mbit')+'</b><div class="tr-level-track" role="meter" aria-label="'+kind+'" aria-valuemin="0" aria-valuemax="'+limit+'" aria-valuenow="'+value+'"><div style="width:'+100*value/limit+'%"></div></div></td>';
    return '<table class="tr-buffer-ledger"><caption>Buffer account · each bar spans 0–'+limit+' Mbit</caption><thead><tr><th>Before</th><th>In (+)</th><th>Played (−)</th><th>After</th></tr></thead><tbody><tr>'+
      cell('before',before)+cell('incoming',arrived)+cell('played',used)+cell('tr-storage',level)+'</tr></tbody></table>';
  }

  function mediaDelivery(live, stage) {
    const origin=live?'camera':'server';
    const originName=live?'Guide':'Recording';
    const middle=live?'Media server':'Network';
    const line=stage===0?arrow('M77 51H207'):stage===1?arrow('M263 51H400'):arrow('M263 51H400')+arrow('M77 51H207');
    const diagram = svg(497,109,'Media travels from the '+originName+' through the '+middle+' to a player with a temporary buffer.',
      markers+wire('M65 51H420')+line+device(origin,43,51)+
      (live?device('server',235,50):'<path class="tr-metal" d="M208 59q-8 -10 2 -17q-1 -15 14 -14q12 -12 23 0q20 -1 19 14q11 12 -1 17z"/>')+
      device('phone',439,51)+label(49,96,originName)+label(234,96,middle)+label(430,96,'Player'));
    const waiting = ['—','A','B'][stage];
    const playing = stage===2?'A':'—';
    return '<div class="tr-media-flow">'+diagram+'<div class="tr-receiver"><span>Receiver buffer · '+waiting+'</span><span>Now playing · '+playing+'</span></div></div>';
  }
  window.TransportDiagrams = { wifi, shopLan, star, switchFrames, bridge, repeater, routerPanel, collisionStates, collisionDrawing, bufferDiagram, mediaDelivery };
})();
