(() => {
  'use strict';
  const models = window.Section2Models;
  const pair = (a, b, c, d) => '<div class="internet-pair"><section><strong>' + a + '</strong><span>' + b +
    '</span></section><section><strong>' + c + '</strong><span>' + d + '</span></section></div>';
  const example = value => '<div class="internet-example">' + value + '</div>';
  const table = (headers, rows) => '<table><thead><tr>' + headers.map(cell => '<th scope="col">' + cell + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const paper = (unit, id, title, source) => ({ unit, id, title, paper: source });

  window.InternetExtraPapers = {
    E2XLINE: {
      label: '9618/11 · May/June 2025 · Q2(c)', marks: 2,
      prompt: 'Programmers in a software development company take part in live video conferences to discuss their work.\nThe video conference is accessed over the internet.\nComplete the table by stating how modems and dedicated lines are used when data is transmitted over the internet.',
      table: { headings: ['Hardware', 'Use'], rows: [['modems', ''], ['dedicated lines', '']] },
      qp: ['papers/e2xline-qp-stem.png', 'papers/e2xline-qp.png'], ms: ['papers/e2xline-ms.png'],
      points: ['Modem: digital data is converted to an analogue signal for the telephone line, or the received signal is converted back to digital data. [1]',
        'Dedicated line: a private/direct link supports faster transmission by providing capacity for its user. [1]'],
      sample: 'A modem converts digital data into an analogue signal for transmission along a telephone line. A dedicated line gives the company a private connection, so at busy times it can carry the conference faster than a congested shared link.'
    },
    E2XIP: {
      label: '9618/11 · Oct/Nov 2025 · Q7(b)', marks: 2,
      prompt: 'Consider the following IP address:\n256.0.0.A\nCircle whether this IP address is IPv4, IPv6 or an invalid IP address.\nIPv4       IPv6       Invalid\nJustify your choice.',
      qp: ['papers/e2xip-qp.png'], ms: ['papers/e2xip-ms.png'],
      points: ['Circle Invalid. The decision alone earns no marks.', 'An IPv4 octet can be at most 255. This candidate contains 256. [1]',
        'It uses dots where the IPv6 form would need colons, or has too few groups without IPv6 abbreviation. [1]'],
      sample: 'Invalid. The first group is 256, above the IPv4 limit of 255. The dotted string also lacks the colon-separated groups of an IPv6 address.'
    }
  };

  // Diagrams use the same coordinates between steps so a changed link stays visible.
  const diagram = (label, height, drawing, caption = '') => `<figure class="internet-figure">
    <svg role="img" aria-label="${label}" viewBox="0 0 600 ${height}">${drawing}</svg>
    ${caption ? '<figcaption>' + caption + '</figcaption>' : ''}</figure>`;
  const word = (x, y, value, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${value}</text>`;
  const wire = (d, cls = '') => `<path class="wire ${cls}" d="${d}"/>`;
  const panel = (x, y, w, h, cls = 'zone') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>`;
  const computer = (x, y) => `<g transform="translate(${x} ${y})">
    <rect class="machine" x="-20" y="-15" width="40" height="28" rx="2"/>
    <path class="device-line" d="M-7 20h14m-7-7v7"/></g>`;
  const router = (x, y) => window.NetworkDiagrams.symbol('router', x, y, {size:24/22});
  const server = (x, y) => `<g transform="translate(${x} ${y})">
    <rect class="machine" x="-17" y="-20" width="34" height="40" rx="3"/>
    <path class="device-line" d="M-11-10h22m-22 9h22m-22 11h4"/></g>`;

  function internetServices(step) {
    const web = step >= 1, mail = step === 2;
    const laptop = [76,100], entry = [192,100], upper = [278,62], lower = [278,139], exit = [364,100];
    const site = [452,65], inbox = [452,137];
    function hop([x1,y1], [x2,y2], flow) {
      const angle = Math.atan2(y2-y1,x2-x1)*180/Math.PI;
      const tip = flow ? `<path class="net-direction" transform="translate(${(x1+x2)/2} ${(y1+y2)/2}) rotate(${angle})" d="M-7-8L10 0-7 8Z"/>` : '';
      return `<g class="packet-hop ${flow}">` + wire(`M${x1} ${y1}L${x2} ${y2}`) + tip + '</g>';
    }
    // The two outbound flows share one access link. They diverge only at a router.
    const first = hop(laptop,entry,mail ? 'shared' : web ? 'web' : '');
    const route = (via, destination, flow) => hop(entry,via,flow) + hop(via,exit,flow) + hop(exit,destination,flow);
    const lines = first + route(upper,site,web ? 'web' : '') + route(lower,inbox,mail ? 'mail' : '');
    const caption = [
      'One laptop can reach both servers through the connected networks.',
      'The laptop sends an HTTPS request. Follow the solid arrows as routers forward its packets to the web server.',
      'Both services share the first link. In this example the HTTPS request takes the upper route and SMTP mail follows the dashed lower route.'
    ][step];
    return diagram('School laptop, provider routers and two museum servers. ' + caption, 195,
      panel(5,6,143,183) + panel(155,6,265,183) + panel(427,6,168,183) +
      word(76,32,'School LAN') + word(287,32,'Provider networks') + word(511,32,'Museum LAN') + lines +
      window.NetworkDiagrams.symbol('laptop',...laptop) + router(...entry) + router(...upper) + router(...lower) + router(...exit) +
      server(...site) + server(...inbox) + word(76,151,'Laptop') + word(287,178,'Routers and links') +
      word(532,71,'Web server','small') + word(532,143,'Mail server','small'), caption);
  }

  function signal(bits, showBits) {
    const slotWidth = 155, left = 65, mid = 68;
    let paths = '';
    for (const [i, bit] of [...bits].entries()) {
      const cycles = bit === '0' ? 2 : 4;
      const x = left + i * slotWidth;
      const points = [];
      for (let j = 0; j <= 120; j++) {
        const y = mid - 17 * Math.sin(2 * Math.PI * cycles * j / 120);
        points.push((j === 0 ? 'M' : 'L') + (x + j * slotWidth / 120).toFixed(1) + ' ' + y.toFixed(1));
      }
      paths += `<rect x="${x}" y="42" width="${slotWidth}" height="53" class="signal-slot"/>` + wire(`M${x} 42v55`, 'guide') + wire(points.join(' '), 'active') +
        word(x + slotWidth / 2, 30, showBits ? 'Bit ' + bit : 'Bit ?', 'signal-bit');
    }
    return diagram('Three equal time slots of a model analogue carrier signal.', 110,
      wire('M65 68H530', 'guide') + paths + wire('M530 42v55','guide'),
      'Model key: two cycles in a slot represent 0. Four cycles represent 1. All three slots have the same duration.');
  }

  const lineUnit = (x, y) => `<g transform="translate(${x} ${y})">
    <rect class="pstn-modem" x="-15" y="-8" width="30" height="16" rx="3"/>
    <path class="pstn-leds" d="M-10 1h3m4 0h3m4 0h3"/></g>`;

  // Keep the subscriber line, exchange contacts and endpoints in the same places on both slides.
  function telephoneNetwork(call) {
    const voice = call === 'clinic', dialUp = call === 'isp', connected = voice || dialUp;
    const links = [
      ['phone', 'M71 38H138', voice],
      ['modem', 'M203 38H138', dialUp],
      ['local-line', 'M138 38V97', connected],
      ['clinic-line', 'M167 116H285', voice],
      ['trunk', 'M138 141V206', dialUp],
      ['isp-line', 'M167 224H285', dialUp]
    ];
    const ways = links.map(([name, d, active]) =>
      `<path data-line="${name}" class="pstn-wire${active ? ' in-call' : ''}" d="${d}"/>`).join('');
    const junction = '<circle class="pstn-junction" cx="138" cy="38" r="4.5"/>';
    // Each selected pair closes one connection inside its exchange.
    const ports = { home:[138,97], clinic:[167,116], trunkOut:[138,141], trunkIn:[138,206], isp:[167,224] };
    const pairs = voice ? [['home','clinic']] : dialUp ? [['home','trunkOut'],['trunkIn','isp']] : [];
    const selected = new Set(pairs.flat());
    const connections = pairs.map(([a,b]) =>
      `<path class="pstn-crosspoint" d="M${ports[a]}L${ports[b]}"/>`).join('');
    const sockets = Object.entries(ports).map(([name,[x,y]]) =>
      `<circle class="pstn-socket${selected.has(name) ? ' selected' : ''}" cx="${x}" cy="${y}" r="4"/>`).join('');
    const phone = (x, y) => `<g transform="translate(${x} ${y})"><path class="pstn-handset"
      d="M-15 3q0-12 15-12T15 3l-7 2-2-6q-6-3-12 0l-2 6z"/></g>`;
    return panel(14,2,270,69,'pstn-home') + panel(115,90,62,57,'pstn-exchange') +
      panel(115,198,62,51,'pstn-exchange') + ways + junction + connections + sockets +
      phone(57,38) + lineUnit(218,38) + phone(300,116) + lineUnit(300,224) +
      word(138,19,'Home') + word(57,63,'Phone') + word(218,63,'Modem') +
      word(205,86,'Local line') + word(58,114,'Local') + word(58,136,'exchange') +
      word(198,179,'Trunk link') + word(58,217,'Distant') + word(58,239,'exchange') +
      word(300,145,'Clinic phone') + word(300,166,'210','pstn-number') +
      word(300,253,'ISP modem') + word(300,274,'730','pstn-number');
  }

  function telephoneMap(call, heading, explanation) {
    return `<figure class="pstn-call" data-call="${call}"><svg role="img" aria-label="${heading}. ${explanation}"
      viewBox="0 0 366 284">${telephoneNetwork(call)}</svg><figcaption><h2>${heading}</h2><p>${explanation}</p>
      <p class="pstn-legend"><span><i></i>Installed line</span><span><i class="reserved"></i>Connected call</span>
        <span><i class="port"></i>Free port</span><span><i class="port selected"></i>Selected port</span></p></figcaption></figure>`;
  }

  function leasedNetwork() {
    return panel(14,2,270,69,'pstn-home') + panel(92,108,232,87,'pstn-home') +
      '<path data-leased-path class="pstn-wire in-call" d="M203 38H138V224H285"/>' +
      lineUnit(218,38) + lineUnit(300,224) +
      word(138,19,'Home') + word(218,63,'Line interface') +
      word(234,144,'Carrier network') + word(234,166,'Reserved capacity','pstn-subtitle') +
      word(300,253,'ISP interface');
  }

  const circuitStages = [
    ['ready', 'Before dialling', 'The home line reaches the local exchange. There is no call to the ISP yet.',
      'The carrier has already connected the home and the ISP. The agreed capacity is reserved.'],
    ['dialling', 'Dial the ISP', 'The modem sends 730 to the local exchange. The call to the ISP is being set up.',
      'No number is dialled. The same two sites can already exchange data.'],
    ['connected', 'Send data', 'The ISP has answered. A channel is reserved for this call, and the modems are carrying user data.',
      'User data travels over the connection already reserved for these two sites.'],
    ['silent', 'Pause the transfer', 'User data stops. The call is still open, so its channel stays reserved.',
      'User data stops here too. The leased capacity remains available. Predict what hanging up will change.'],
    ['released', 'Hang up', 'The exchanges release the circuit. Another caller can use the channel. To reach the ISP again, dial 730.',
      'Capacity stays reserved for these two sites throughout the lease. They can send again immediately.']
  ];

  function circuitComparison([phase, heading, switchedText, leasedText]) {
    const callOpen = phase === 'connected' || phase === 'silent';
    const digits = phase === 'dialling'
      ? '<g class="dial-digits" data-signal="digits"><rect x="63" y="75" width="46" height="21" rx="4"/>' +
        word(86,91,'730','pstn-number') + '<path d="M122 74h4v8h4l-6 8-6-8h4z"/></g>' : '';
    const data = phase === 'connected'
      ? '<g data-signal="payload" class="circuit-data"><path d="M138 151l5 5-5 5-5-5z M138 165l5 5-5 5-5-5z M138 179l5 5-5 5-5-5z"/></g>' : '';
    function side(service, title, allocated, drawing, detail) {
      return `<figure data-service="${service}" data-allocated="${allocated}"><h3>${title}</h3>
        <svg viewBox="0 0 366 284" role="img" aria-label="${title}. ${detail}">${drawing}${data}</svg>
        <figcaption>${detail}</figcaption></figure>`;
    }
    return `<section class="circuit-comparison" data-phase-label="${phase}"><h2>${heading}</h2>
      <div class="circuit-legend"><span><i></i>Installed line</span><span><i class="reserved"></i>Reserved channel</span><span><b>◆</b> User data</span></div>
      <div class="circuit-pair">${side('pstn','PSTN dial-up',callOpen,telephoneNetwork(callOpen ? 'isp' : 'idle') + digits,switchedText)}
      ${side('leased','Dedicated (leased) line',true,leasedNetwork(),leasedText)}</div></section>`;
  }

  function cellular(location, serving) {
    // The phone stays in the overlap while its serving station changes.
    const phoneX = { A: 95, overlap: 287, B: 478 }[location];
    const stationX = { A: 157, B: 420 };
    const tower = id => `<g data-station="${id}" transform="translate(${stationX[id]} 115)">
      <path class="device-line" d="M0 0l-11 32 11-8 11 8zM-6 17H6"/><circle class="antenna" r="5"/></g>`;
    const area = location === 'overlap' ? 'the overlap of cells A and B' : 'cell ' + location + ' only';
    const label = `The phone is in ${area}. Its radio link is to base station ${serving}. Both stations connect to the same operator network.`;
    return diagram(label, 280,
      '<ellipse class="coverage" cx="175" cy="161" rx="164" ry="84"/><ellipse class="coverage other" cx="400" cy="161" rx="164" ry="84"/>' +
      wire(`M${stationX.A} 115V61H226V46`, 'cell-link') + wire(`M${stationX.B} 115V61H348V46`, 'cell-link') +
      wire('M409 26H459', 'cell-link') + panel(165,6,244,40,'machine') + word(287,33,'Operator network') +
      panel(459,6,132,40,'machine') + word(525,33,'Internet') +
      wire(`M${stationX[serving]} 115L${phoneX} 183`, 'radio') + tower('A') + tower('B') +
      word(175,178,'Station A') + word(400,178,'Station B') + word(95,127,'Cell A') + word(478,127,'Cell B') +
      `<g class="cell-phone" transform="translate(${phoneX} 183) scale(.7)">` +
      window.TransportDiagrams.device('phone',0,0) + '</g>' + word(phoneX,270,'Phone'),
      `<span class="ns-legend cell-legend"><span><i class="cell-radio-key"></i>Active radio link to <b>${serving}</b></span>
        <span><i class="ns-cable-key"></i>Network links</span><span><i class="cell-area-key"></i>Approximate coverage</span></span>`);
  }

  // Each path ends horizontally. Stop the shaft inside the arrowhead at the interface.
  function frameArrow(path, x, y, reverse = false) {
    const direction = reverse ? -1 : 1;
    return `<path class="wire active" d="${path}H${x}" pathLength="100" stroke-dasharray="${reverse ? '93 7' : '96 4'}"/>` +
      `<path class="arrow-tip" transform="translate(${x} ${y}) scale(${direction} 1)" d="M0 0l-13-7v14z"/>`;
  }

  function packetHop(stage) {
    const reply = stage === 2;
    const tabletIp = '192.0.2.20', serverIp = '198.51.100.34';
    const [from,to] = [[95,275],[323,501],[501,323]][stage];
    const hop = ['Tablet to router','Router to server','Server to router'][stage];
    return diagram(`Tablet ${tabletIp} and server ${serverIp} on separate LANs. Current frame: ${hop}.`, 135,
      panel(7,7,225,119) + panel(365,7,227,119) +
      word(119,32,'Tablet LAN') + word(478,32,'Server LAN') +
      wire('M95 69H275') + wire('M323 69H501') + frameArrow(`M${from} 69`,to,69,reply) +
      window.TransportDiagrams.device('tablet',80,69) + router(299,69) + server(518,69) +
      word(119,117,tabletIp,'ip-address') + word(299,111,'Router') + word(478,117,serverIp,'ip-address')) +
      '<dl class="internet-packet">' + [
        ['Frame on this link', hop],
        ['Source IP', reply ? serverIp : tabletIp],
        ['Destination IP', reply ? tabletIp : serverIp]
      ].map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('') + '</dl>';
  }

  function subnetScene(mode) {
    const broadcast = mode === 'broadcast', fault = mode === 'fault';
    const stop = '<g class="net-stop"><path d="M322 56v30"/>' + word(298,40,'Blocked') + '</g>';
    const visitor = 'M74 94H162V71';
    const branch = 'M162 94V116';
    const accounts = 'M440 71V94H523 M454 94V114H468';
    const description = broadcast ? 'A visitor broadcasts to the other visitor and the router only.' :
      fault ? 'A fault is reported on the accounts segment.' : 'The router blocks a visitor request to accounts.';
    return diagram(description, 178,
      panel(6,7,209,164) + panel(379,7,212,164) + word(111,35,'Visitor subnet') + word(486,35,'Accounts subnet') +
      wire(visitor+'H274') + wire(branch+'H125') + wire('M322 71H440') + wire(accounts) +
      (fault ? wire(accounts,'fault') : word(54,68,'Sender','small') + frameArrow(visitor,274,71)) +
      (broadcast ? frameArrow(branch,125,116,true) : '') +
      '<circle cx="162" cy="94" r="4" fill="var(--pine)"/><circle cx="454" cy="94" r="4" fill="var(--pine)"/>' +
      router(298,71) + computer(54,94) + computer(105,116) + computer(543,94) + computer(488,114) +
      (mode === 'filter' ? stop : '') + word(298,119,'Router') +
      word(485,159,fault ? 'Fault reported' : 'Accounts hosts','small'),
      broadcast ? 'Visitor broadcast: other hosts on the visitor segment receive it. The router keeps it inside that segment.' :
        fault ? 'Only accounts devices report a fault. Begin tests on their shared local segment and gateway interface.' :
          'Visitor request to accounts: the router checks its rule and blocks this traffic at the boundary.');
  }

  const v4Example = models.ipv4('192.0.2.45');
  function ipv4Octets(ip, prefix) {
    return '<ol class="ip-octets" aria-label="Octets in order">' + ip.octets.map((octet, i) => {
      const bits = ip.bits.slice(i*8, i*8+8);
      const value = prefix === undefined ? bits : octetBits(bits, prefix - i*8);
      return `<li><b>${octet}</b><code>${value}</code></li>`;
    }).join('') + '</ol>';
  }
  function expandedIPv6(address) {
    const groups = models.ipv6(address).expanded.split(':');
    return example('<span class="ip-groups">' + groups.slice(0,4).join(':') + ':<wbr>' + groups.slice(4).join(':') + '</span>');
  }

  const sourceIP = '192.168.8.70';
  const originalLan = models.subnetModel(sourceIP,24);
  const smallerLan = models.subnetModel(sourceIP,26);
  function octetBits(bits, prefixBits) {
    const split = Math.max(0, Math.min(8, prefixBits));
    const prefix = split ? '<mark>' + bits.slice(0,split) + '</mark>' : '';
    const host = split < 8 ? '<span>' + bits.slice(split) + '</span>' : '';
    return '<span class="internet-bits">' + prefix + host + '</span>';
  }
  function prefixKey({prefix, hostBits}) {
    return '<div class="ip-key"><span>Network prefix · ' + prefix + ' bits</span><span>Host ID · ' + hostBits + ' bits</span></div>';
  }
  function prefixView(item) {
    return example(item.address+'/'+item.prefix) + prefixKey(item) + ipv4Octets(item,item.prefix);
  }
  function subnetBoundary(address) {
    return address + '<br>Final octet ' + octetBits(models.ipv4(address).bits.slice(-8),smallerLan.prefix-24);
  }
  function subnetView(client, target) {
    const {prefix} = client;
    const rows = [['Source',client],['Destination',target]];
    return prefixKey(client) +
      '<div class="ip-comparison">' + rows.map(([name,item]) =>
        `<dl><div><dt>${name}</dt><dd>${item.address}/${prefix}</dd></div>
          <div><dt>Final octet</dt><dd>${octetBits(item.bits.slice(-8),prefix-24)}</dd></div>
          <div><dt>Subnet</dt><dd>${item.network}/${prefix}</dd></div></dl>`
      ).join('') + '</div>';
  }

  const subnetControls = '<div class="internet-controls"><label>Destination<select data-destination>' +
    '<option>192.168.8.90</option><option>192.168.8.140</option></select></label>' +
    '<label>Prefix length<select data-prefix><option value="26">/26</option><option value="24">/24</option></select></label>' +
    '<button data-compare>Compare prefixes</button><button data-reset>Reset</button></div><div class="internet-result" aria-live="polite"></div>';

  function mountSubnet(root) {
    const destination = root.querySelector('[data-destination]');
    const prefix = root.querySelector('[data-prefix]');
    const result = root.querySelector('.internet-result');
    function predict() {
      result.textContent = `Source ${sourceIP}/${prefix.value}. If both prefixes match, send directly to the destination. Otherwise send to the gateway first. Predict the first hop.`;
    }
    function check() {
      const { client, target, sameNetwork, delivery } = models.subnetComparison(sourceIP, destination.value, Number(prefix.value));
      result.innerHTML = subnetView(client,target) + '<p><b>' + delivery + '.</b> ' +
        (sameNetwork ? 'Send the local frame towards the destination interface.' : 'Send the local frame to the router. Keep the remote IP destination in the packet.') + '</p>';
    }
    for (const control of [destination, prefix]) control.onchange = predict;
    root.querySelector('[data-compare]').onclick = check;
    root.querySelector('[data-reset]').onclick = () => { destination.selectedIndex = 0; prefix.selectedIndex = 0; predict(); };
    predict();
  }

  const atlas = { host: 'atlas.example', address: '192.0.2.40', path: '/maps/coast', response: 'Map data' };
  const courses = { host: 'courses.example', address: '203.0.113.20', path: '/lesson', response: 'Page data' };

  function mapUrl(path, compare = false) {
    const start = path.lastIndexOf('/') + 1;
    const value = compare ? path.slice(0,start) + '<mark>' + path.slice(start) + '</mark>' : path;
    return '<code class="url-address"><span class="url-origin"><span class="url-scheme">https</span>://' +
      '<span class="url-host">' + atlas.host + '</span></span><wbr><span class="url-path">' + value + '</span></code>';
  }

  function urlParts() {
    const parts = [
      ['scheme', 'Scheme', 'https', 'Use a secure HTTPS connection.'],
      ['host', 'Host name', atlas.host, 'Look up this domain’s IP address.'],
      ['path', 'Path', atlas.path, 'Ask the server for the coast map.']
    ];
    return mapUrl(atlas.path) + '<dl class="url-parts">' + parts.map(([key,name,value,use]) =>
      `<div><dt>${name} <code class="url-${key}">${value}</code></dt><dd>${use}</dd></div>`
    ).join('') + '</dl>';
  }

  function dnsMessages(records, resource) {
    // Derive the visible exchanges from the same trace that decides cache use and failures.
    return records.map(state => {
      if (state.failed === 1) return ['failure', 'No DNS reply'];
      if (state.failed === 3) return ['failure', 'No page returned'];
      if (state.active.length === 1) return ['local', state.addressKnown ? 'Cached IP: ' + resource.address : 'Parse URL'];
      if (state.delivered) return ['web-reply', resource.response];
      if (state.active[0] === 1) return ['dns-reply', 'A record · ' + resource.address];
      if (state.active.includes(3)) return ['web-request', 'HTTPS GET ' + resource.path];
      return ['dns-query', 'A query · ' + resource.host];
    });
  }

  function messageChart(messages) {
    const origins = { 'dns-query': 'Browser to DNS resolver', 'dns-reply': 'DNS resolver to browser',
      'web-request': 'Browser to web server', 'web-reply': 'Web server to browser',
      local: 'Browser action', failure: 'Browser observes an unavailable service' };
    return '<div class="internet-sequence"><div class="sequence-head"><b>Browser</b><b>DNS resolver</b><b>Web server</b></div>' +
      '<ol class="exchange-log" aria-label="Events from earliest to latest">' + messages.map(([kind, label]) => {
        const arrow = kind === 'local' || kind === 'failure' ? '' : '<span class="exchange-line" aria-hidden="true"></span>';
        return `<li class="exchange ${kind}" aria-label="${origins[kind]}: ${label}"><span class="exchange-label">${label}</span>${arrow}</li>`;
      }).join('') + '</ol></div>';
  }

  const normalLookup = models.dnsTrace();
  const teachingMessages = dnsMessages(normalLookup, atlas);
  const dnsControls = '<div class="internet-controls"><label>Local address cache<select data-cache>' +
    '<option value="miss">No usable entry</option><option value="hit">Valid entry</option></select></label>' +
    '<label>Service condition<select data-failure><option value="none">Both available</option><option value="dns">DNS unavailable</option>' +
    '<option value="web">Web service unavailable</option></select></label></div>' +
    '<div class="internet-result dns-result" aria-live="polite"></div><div class="frame-tools"><button data-message-back>Previous event</button>' +
    '<button data-message>Next event →</button><button data-dns-reset>Reset</button></div>';

  function mountDns(root) {
    const cache = root.querySelector('[data-cache]');
    const failure = root.querySelector('[data-failure]');
    const result = root.querySelector('.internet-result');
    const next = root.querySelector('[data-message]');
    const previous = root.querySelector('[data-message-back]');
    let events, messages, cursor;
    function draw() {
      const item = events[cursor];
      const detail = item.failed === 1 ? 'No usable address. The browser cannot start the web connection.' : item.line;
      result.innerHTML = messageChart(messages.slice(0, cursor + 1)) +
        '<p class="dns-status"><b>' + item.title + '.</b> ' + detail + '</p>';
      next.disabled = cursor === events.length - 1;
      previous.disabled = cursor === 0;
    }
    function start() {
      cursor = 0;
      events = models.dnsTrace({ cache: cache.value, failure: failure.value });
      messages = dnsMessages(events, courses);
      draw();
    }
    cache.onchange = failure.onchange = start;
    previous.onclick = () => { if (cursor > 0) cursor--; draw(); };
    next.onclick = () => { if (cursor < events.length - 1) cursor++; draw(); };
    root.querySelector('[data-dns-reset]').onclick = () => { cache.selectedIndex = 0; failure.selectedIndex = 0; start(); };
    start();
  }

  window.InternetSlides = [
    {
      unit: 6, id: 'internet-and-web', title: 'The internet and the World Wide Web',
      frames: [
        { html: internetServices(0), note: 'The internet is a global system of interconnected networks that carry packets using shared protocols. Each router uses the destination IP address to choose the next hop. Trace a possible route from the school to the museum.' },
        { html: internetServices(1), note: 'The World Wide Web (WWW) is a collection of linked resources. Browsers fetch these resources from web servers using HTTP or HTTPS.' },
        { html: internetServices(2), note: 'The mail app sends a message without requesting a web page. If the same student opens webmail in a browser, which server provides the webmail page?' }
      ]
    },
    {
      unit: 6, id: 'internet-web-summary', title: 'Internet and WWW compared',
      visual: table(['For a comparison', 'What to write'], [
        ['Internet', 'Networks, routers and links carry packets between devices across the world.'],
        ['WWW', 'A service carried over these networks. Browsers use HTTP/HTTPS to request linked resources from web servers.'],
        ['An example', 'A mail app sending a message by SMTP also uses the internet. That exchange can continue while a website is unavailable.']
      ]),
      lines: ['Compare infrastructure with a service. Give an example that identifies the actual exchange.']
    },
    {
      unit: 6, id: 'service-evidence', title: 'Transfer task · Two results at a museum',
      task: { marks: 3, prompt: 'A museum’s ticket website fails to load on a laptop. The same laptop sends a photo via a non-web file-transfer service to an archive reachable only over the internet. A student concludes that the internet connection is down. Use both observations to evaluate the claim.',
        points: ['The successful remote transfer demonstrates working internet connectivity to the archive.', 'The website is a WWW service on the internet.', 'Failure to reach that page gives evidence about that service or its route. The observations do not identify the precise fault.'],
        sample: 'The remote transfer used the internet successfully. The ticket website is one WWW service on that infrastructure. The page or its route may be unavailable even while another internet service works.' }
    },
    {
      unit: 6, id: 'modem-pstn', title: 'Modems on an analogue telephone line',
      frames: [
        { html: signal('010', true), note: 'A carrier wave carries data on the phone line. One rise and fall makes a cycle. The modem changes the frequency (modulation). Count the cycles in each equal time slot for 010.' },
        { html: signal('101', false), note: 'A new message arrives with a different waveform. The receiving modem demodulates it to recover the bits. Use the key to predict all three bits.' },
        { html: signal('101', true), note: 'Four, two, four cycles give 101. Real modems use more complex signalling. The waveform illustrates one way to represent the bits.' }
      ]
    },
    {
      unit: 6, id: 'pstn-circuit', title: 'How the PSTN connects a call',
      visual: '<p>On the traditional Public Switched Telephone Network (PSTN), a home phone and a dial-up modem can share one local line. The diagram uses short example numbers.</p>',
      frames: [
        { html: telephoneMap('idle', 'Before a call', 'Trace the home line to the local telephone exchange. Which outgoing line would the exchange need for a call to the clinic on 210?') },
        { html: telephoneMap('clinic', 'The home phone dials 210', 'The clinic answers. Follow the connection inside the local exchange to the clinic line. The circuit stays connected throughout the call.') },
        { html: telephoneMap('released', 'The caller hangs up', 'The exchange releases the circuit. The cables stay in place. Which path will the modem use when it dials 730?') },
        { html: telephoneMap('isp', 'The home modem dials 730', 'The internet service provider (ISP) answers. The exchanges reserve one channel on the link between them, called a trunk. The two modems can now send and receive data at the same time. The ISP connects the user to the internet.') }
      ]
    },
    {
      unit: 6, id: 'dedicated-lines', title: 'Dedicated lines and dial-up circuits',
      frames: circuitStages.map(stage => ({ html: circuitComparison(stage) }))
    },
    {
      unit: 6, id: 'dedicated-line-capacity', title: 'Choosing link capacity for a studio',
      visual: pair('Shared 100 Mbit/s broadband', 'Other users can occupy capacity. In this example only 12 Mbit/s is available at a busy time.',
        'Dedicated 30 Mbit/s line', 'The provider reserves 30 Mbit/s for this customer between two fixed endpoints.'),
      lines: ['A radio studio must send 20 Mbit/s at busy times. Only the reserved link in this example can sustain that rate.', 'A leased line can cost more and needs fixed endpoints. Its benefit depends on the capacity purchased.']
    },
    {
      unit: 6, id: 'fixed-access-summary', title: 'Modems, PSTN and dedicated lines',
      visual: table(['Name', 'Describe the role'], [
        ['Modem', 'Modulates a signal to represent outgoing bits and demodulates the incoming signal. On an analogue telephone link it converts between digital data and analogue signals.'],
        ['PSTN', 'Switching centres connect the caller’s modem to the ISP over different types of line. Full-duplex modems can send and receive at the same time.'],
        ['Dedicated line', 'The provider reserves capacity between two fixed endpoints for the lease term. The customer can use it without dialling again, even after a long idle period.']
      ]),
      lines: ['For a comparison, say how long each service reserves capacity and what the user must do before sending again.']
    },
    paper(6, 'telephone-paper', 'Knowledge recall · Telephone access', 'E019'),
    paper(6, 'conference-lines-paper', 'Knowledge recall · Conference hardware', 'E2XLINE'),
    {
      unit: 6, id: 'cell-phone-network', title: 'Cell phone networks and handover',
      frames: [
        { html: cellular('A', 'A'), note: 'A cell is an area covered by a base station. The phone exchanges low-power radio signals with station A. The station passes data to the operator. Many phones share one station.' },
        { html: cellular('overlap', 'A'), note: 'The phone enters the overlapping coverage area and is still using A. Point to the link that will change if the network hands the connection to B.' },
        { html: cellular('overlap', 'B'), note: 'The phone has stayed in the same place for this comparison. Its active radio link now ends at B. Both stations connect to the same operator network.' },
        { html: cellular('B', 'B'), note: 'The phone continues moving using station B. The remote destination can stay the same while the station changes. Real coverage depends on terrain and buildings.' }
      ]
    },
    {
      unit: 6, id: 'cell-access-summary', title: 'Cell phone networks and access choices',
      visual: table(['Requirement', 'Link the mechanism to the result'], [
        ['Describe mobile transmission', 'A tower can give the cell’s base station antenna a clearer line of sight. Many phones can exchange low-power radio signals with it simultaneously. It links them to the operator’s network.'],
        ['Explain mobility', 'Handover can transfer a moving phone to another serving station. A gap in coverage can interrupt the service.'],
        ['Justify fixed capacity', 'A dedicated line reserves capacity between fixed points. This supports a predictable rate where shared capacity varies.']
      ]),
      lines: ['Name the physical link, its endpoint and the effect on the user. Check coverage for a mobile user and the contracted rate for a fixed link.']
    },
    paper(6, 'phone-paper', 'Knowledge recall · Drivers on the road', 'E2D04'),
    {
      unit: 6, id: 'festival-access', title: 'Transfer task · Two festival feeds',
      task: { marks: 4, prompt: 'A festival has a fixed studio. Its feed needs 25 Mbit/s continuously; the organiser can rent a dedicated 35 Mbit/s line. A second reporter walks along the parade with a phone. Cellular service covers most of the route, with a gap in a tunnel. Choose an access method for each feed. Explain the benefit for each and predict what happens in the tunnel.',
        points: ['Use the dedicated line between fixed endpoints for the studio.', 'Its reserved 35 Mbit/s exceeds the required 25 Mbit/s.', 'Use cellular for the moving reporter. Radio and handover allow movement between coverage areas.', 'Without radio coverage in the tunnel, the live feed can be interrupted.'],
        sample: 'Use the dedicated line for the fixed studio: its reserved 35 Mbit/s exceeds the required rate. Use cellular for the reporter; the phone can hand over between base stations as the reporter walks. The tunnel can interrupt the feed when no station is reachable.' }
    },
    {
      unit: 7, id: 'ip-interface', title: 'IP addresses and packet delivery',
      frames: [
        { html: packetHop(0), note: 'An IP address identifies a network interface. The arrow shows who receives this frame. Match the destination IP to the labels. Which machine should receive the packet at the end of its journey?' },
        { html: packetHop(1), note: 'The router uses the destination IP and its routing table, then forwards the packet in a new frame. Compare both IP fields with the previous step. This route uses no address translation.' },
        { html: packetHop(2), note: 'The server creates a new packet for its reply. Its source and destination IP fields switch roles. Each interface can obtain an IP automatically or have one configured; a device can use separate addresses for Wi-Fi and Ethernet.' }
      ]
    },
    {
      unit: 7, id: 'ipv4-format', title: 'IPv4 address format',
      visual: example(v4Example.address),
      frames: [
        { html: ipv4Octets(v4Example),
          note: 'The dots separate four eight-bit groups called octets. Write each group as a denary number. The address contains 4 × 8 = 32 bits.' },
        { html: pair('Smallest octet', '00000000 = 0', 'Largest octet', '11111111 = 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255'),
          note: 'A dotted-decimal IPv4 address requires four integer groups in this range. Could a final group of 300 fit?' },
        { html: example('300 > 255'), note: '300 needs more than eight bits. A string can have three dots and still be invalid as IPv4.' }
      ]
    },
    {
      unit: 7, id: 'ipv6-format', title: 'IPv6 address format and abbreviation',
      frames: [
        { html: expandedIPv6('2001:db8::a:2f'), note: 'Count eight groups of four hexadecimal digits. Each digit encodes four bits: 8 × 4 × 4 = 128 bits. Colons separate the groups.' },
        { html: example('2001:db8:<mark>0:0:0:0</mark>:a:2f'), note: 'Leading zeros in a group may be omitted. A whole zero group still needs one zero in this form.' },
        { html: example('2001:db8<mark>::</mark>a:2f'), note: 'One double colon can stand for consecutive all-zero groups. Four groups are visible; insert four zero groups to restore eight. The stored address still has 128 bits.' },
        { html: example('2001:db8:4:6::8'), note: 'Expand this different address. How many all-zero groups does its double colon represent?' },
        { html: expandedIPv6('2001:db8:4:6::8'), note: 'Eight minus five visible groups leaves three all-zero groups. A second double colon would leave their positions ambiguous.' }
      ]
    },
    {
      unit: 7, id: 'ip-format-summary', title: 'IPv4 and IPv6 compared',
      visual: table(['Check', 'IPv4', 'IPv6'], [
        ['Address size', '32 bits = 4 × 8', '128 bits = 8 × 16'],
        ['Full form', 'Four denary octets (0–255), separated by dots.', 'Eight hexadecimal groups separated by colons. Each group represents 16 bits.'],
        ['Validity', 'Check the range as well as the number of groups.', 'Leading zeros may be omitted. Expand one :: to recover the missing zero groups.']
      ]),
      lines: ['For a justification, point to a specific group or separator in the supplied address and state the rule it meets or breaks.']
    },
    paper(7, 'server-address-paper', 'Paper practice · A server address', 'E020A'),
    paper(7, 'address-check-paper', 'Transfer task · An address to check', 'E2XIP'),
    {
      unit: 7, id: 'subnet-prefix', title: 'Subnetting and the network prefix',
      frames: [
        { html: prefixView(originalLan), note: 'A subnet is a logical part of a network. Here the first 24 bits form the network ID shared by its devices. The last eight bits form the host ID. This interface has host ID 70.' },
        { html: prefixView(smallerLan), note: 'The administrator splits this LAN into smaller subnets. Keep .70, but use /26. In 70 = 01000110, the first two bits (01) now join the network prefix. Six host bits remain.' },
        { html: prefixKey(smallerLan) + pair('Network address', subnetBoundary(smallerLan.network), 'Broadcast address', subnetBoundary(smallerLan.broadcast)), note: 'Try all zeros and all ones for the host bits. In 192.168.8.64/26, .64 names the network. The broadcast address .127 reaches all hosts on this subnet. Neither can name one host.' },
        { html: example('Mask ' + smallerLan.mask) + ipv4Octets(models.ipv4(smallerLan.mask),smallerLan.prefix), note: 'A mask marks prefix bits with ones. Its last octet here is 11000000 (= 192). Would .90 and .140 have the same prefix as .70?' }
      ]
    },
    {
      unit: 7, id: 'subnet-next-hop', title: 'Subnetting and the first hop',
      visual: subnetControls, mount: mountSubnet,
      lines: ['Keep the source at .70. Compare .90 and .140 with /26. Then keep .140 and change only the prefix to /24.', 'The first 24 bits match in every trial. With /26, compare two more bits. With /24, all eight bits of the final octet identify the host.']
    },
    {
      unit: 7, id: 'why-subnet', title: 'Why use subnetting?',
      frames: [
        { html: subnetScene('broadcast'), note: 'Each subnet here has a separate LAN segment. Point to the hosts spared unrelated broadcast traffic; this improves performance as the number of devices grows.' },
        { html: subnetScene('filter'), note: 'Suppose the administrator removes the rule. The router could then forward the request into the accounts subnet. A different prefix alone provides no access control.' },
        { html: subnetScene('fault'), note: 'Grouping hosts by subnet narrows the fault search. Staff can repair Accounts while Visitors stays online. To expand, assign a spare address range to a new segment.' }
      ]
    },
    {
      unit: 7, id: 'subnet-summary', title: 'Subnetting purposes and delivery',
      visual: table(['What the question asks', 'Answer with a consequence'], [
        ['Which first hop?', 'Compare both addresses under the given prefix. A local destination is reached on the LAN; an off-subnet destination uses a gateway.'],
        ['Explain performance', 'Separate broadcast domains confine local broadcasts, so fewer devices receive unrelated traffic.'],
        ['Explain security or management', 'Filtering at a subnet boundary can limit access to sensitive hosts. Grouping devices by subnet can also help isolate faults.']
      ]),
      lines: ['The network ID is the shared prefix. The host ID identifies one interface within that subnet. Can 192.168.3.8/24 and 192.168.4.8/24 both use host ID 8? Explain.']
    },
    paper(7, 'segments-paper', 'Knowledge recall · Two uses of network segments', 'E020B'),
    {
      unit: 7, id: 'public-private-ip', title: 'Public and private IP addresses',
      frames: [
        { html: pair('Studio A printer', 'Private address 192.168.1.7', 'Studio B printer', 'Private address 192.168.1.7'),
          note: 'Two separate organisations can reuse a private IPv4 address. It identifies an interface inside its own network. Internet routers do not forward traffic globally to this private address.' },
        { html: table(['Observed on this side of the gateway', 'Source IP of the request'], [
            ['Inside the studio LAN', '192.168.1.28 (private laptop address)'],
            ['On the provider link', '198.51.100.8 (stands in for the gateway’s public address)']
          ]),
          note: 'Now a laptop in Studio A requests a web page. It sends a frame to the gateway. The web server is the packet’s destination. Network address translation (NAT) replaces the laptop’s private source IP with the gateway’s shared public address and maps the reply back.' },
        { html: pair('Public address', 'Globally routable. Incoming connection attempts can arrive if routing and rules permit.', 'Private address', 'No direct global route. Other internal devices or an explicitly forwarded service may still reach the device.'),
          note: 'A firewall can control allowed connections; authentication controls who may use a service. Address scope alone does not guarantee protection.' }
      ]
    },
    {
      unit: 7, id: 'static-dynamic-ip', title: 'Static and dynamic IP addresses',
      visual: table(['How the address is assigned', 'First visit', 'Next visit'], [
        ['Printer: fixed assignment', '10.1.5.7', '10.1.5.7'],
        ['Visitor: automatic lease', '10.1.5.28', '10.1.5.28 or another available address']
      ]),
      lines: ['A static assignment keeps the chosen address stable. Computers can keep using the same configured printer address.', 'With dynamic allocation, a home gateway can use DHCP to lease private addresses from a pool. An address can be reused when the lease expires.']
    },
    {
      unit: 7, id: 'address-types-summary', title: 'Public, private, static and dynamic IP addresses',
      visual: table(['Question', 'Two different answers'], [
        ['Where is it routable?', 'Public addresses can be routed on the internet. Private addresses are used internally and can be reused in separate networks.'],
        ['How is it assigned?', 'Static assignments are intended to stay fixed. A dynamic address is allocated as needed and can change at renewal or reconnection.'],
        ['What follows?', 'A publicly reachable service needs controls on inbound access. A static internal address helps clients find a local service consistently.']
      ]),
      lines: ['Classify scope and assignment separately. A device can have a private static address or a public dynamic address.']
    },
    paper(7, 'address-types-paper', 'Knowledge recall · Address descriptions', 'E020D'),
    {
      unit: 7, id: 'clinic-addresses', title: 'Transfer task · A clinic network',
      task: { marks: 4, prompt: 'A sensor, 10.4.0.20/26, sends readings to a collector at 10.4.0.80. A guest network must be unable to read the collector. The collector receives the same private address from a lease pool on two consecutive days. State the sensor’s first hop and justify it. Explain one way to restrict guest access and what the two days tell you about assignment.',
        points: ['The sensor sends the packet via its gateway.', 'With /26, .20 lies in .0–.63 and .80 in .64–.127.', 'Put guests on a separate subnet/segment and filter their traffic to the collector at the boundary.', 'An automatic lease can renew with the same value. Two unchanged readings do not establish a static assignment.'],
        sample: 'The gateway is the first hop because .20 and .80 belong to different /26 blocks. Put guests on a separate subnet and block their requests to the collector at the router. The lease can retain its old value at renewal, so the repeated address can still be dynamic.' }
    },
    {
      unit: 7, id: 'url-parts', title: 'Uniform Resource Locators (URLs)',
      frames: [
        { html: urlParts(), note: 'A URL identifies a resource. Here :// separates the scheme from the host name. The next slash starts the path.' },
        { html: '<div class="url-compare">' + mapUrl(atlas.path,true) + mapUrl('/maps/rivers',true) + '</div>',
          note: 'Only the last part of the path changes from coast to rivers. The protocol and host name stay the same. The browser can reuse a valid cached IP address to request the other map.' }
      ]
    },
    {
      unit: 7, id: 'dns-resolution', title: 'Domain Name Service (DNS) and web requests',
      frames: [
        { html: messageChart(teachingMessages.slice(0, 2)), note: 'Read from top to bottom. The browser has no cached address. It asks the resolver for the A record of atlas.example, which gives its IPv4 address. The browser keeps /maps/coast for the web request.' },
        { html: messageChart(teachingMessages.slice(0, 3)), note: 'The resolver checks its cache or asks other DNS servers. The dashed arrow shows its reply. The browser can cache the returned address 192.0.2.40 until it expires.' },
        { html: messageChart(teachingMessages.slice(0, 4)), note: 'Routers carry the packets to the resolved address. The browser establishes an HTTPS connection and requests /maps/coast from the named web service.' },
        { html: messageChart(teachingMessages), note: 'The web server returns the map data. The browser interprets and displays it. Locate the two replies and identify what each one supplies.' }
      ]
    },
    {
      unit: 7, id: 'dns-cache-lab', title: 'DNS cache and service availability',
      visual: dnsControls, mount: mountDns,
      lines: ['Solid arrows show requests. Dashed arrows show replies. With DNS unavailable, which cache setting lets you fetch the page?']
    },
    {
      unit: 7, id: 'url-dns-summary', title: 'URL, DNS and web server roles',
      visual: table(['Stage', 'Give the sender, receiver and data'], [
        ['Parse the URL', 'The browser separates the scheme, host name and path. The host identifies a service; the path identifies its resource.'],
        ['Resolve the name', 'Use a valid cached address or query DNS with the host name. The DNS response supplies an IP address.'],
        ['Retrieve the resource', 'Connect to the web server at the resolved address using the specified scheme. Request the resource path. The server returns the content and the browser displays it.']
      ]),
      lines: ['First check for a usable cached copy of the resource. A cached IP address alone can save a DNS lookup. The browser still needs the content.']
    },
    paper(7, 'browser-paper', 'Knowledge recall · Opening a web page', 'E2D05'),
    {
      unit: 7, id: 'resource-transfer', title: 'Transfer task · A second map',
      task: { marks: 4, prompt: 'A browser has just displayed https://maps.example/east. It still has a valid address mapping for maps.example. A user enters https://maps.example/west. The resolver is offline. The web server returns “resource not found”. Explain how this can happen, and predict what would happen for a new host name with no cached address.',
        points: ['The new URL uses the same host, so the browser can reuse the cached IP address.', 'It reaches the web server and requests a different path, /west.', 'The web server can report a missing resource even though the host address is correct.', 'With no cached address or working resolver, the browser cannot obtain an address for the new name in this example.'],
        sample: 'The host is unchanged, so the cached IP address lets the browser reach its web server and request /west. That path can be missing even when the address is correct. With a new name, no cached mapping and no working resolver, the browser cannot obtain the address needed to start the web connection.' }
    },
    {
      unit: 7, id: 'tide-station', title: 'Transfer task · The tide station',
      task: {
        marks: 5,
        prompt: 'A tide station has no cable or cell coverage. A cliff blocks the direct path to a dish on shore. There is no relay on the cliff, but the station has a clear view of a communications satellite.\nChoose a link for live video to shore and justify your choice. Staff at the station must also replay yesterday’s video when this link fails. Specify what they need locally. Could a cached DNS address keep the live feed running on shore during a complete link outage? Explain.',
        points: ['Choose a satellite link to shore. [1]', 'The satellite provides a reachable relay. The direct terrestrial microwave path is obstructed. [1]', 'Store the recording at the station before the outage. [1]', 'Provide local playback software and processing so it can run without contacting the remote service. [1]', 'A cached address locates the service. New video cannot cross the failed link, so any existing playback buffer will eventually empty. [1]'],
        sample: 'Use the satellite. The station can send to it and it can relay the signal to shore, whereas the cliff blocks the direct dish link. Keep a copy of yesterday’s recording and a player that runs on a station computer. The shore computer may still know the server address, but no new video reaches it over the failed link. Playback stops when the buffered video runs out.'
      }
    }
  ];
})();
