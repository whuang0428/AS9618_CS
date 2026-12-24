/* Communication · Network scope, service roles, topologies and cloud computing. */
(() => {
  'use strict';

  function table(headings, rows) {
    return '<table><thead><tr>' + headings.map(h => `<th scope="col">${h}</th>`).join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(v => `<td>${v}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
  }

  const diagrams = window.NetworkDiagrams;

  const frame = (html, note) => ({ html, note });
  const task = (marks, prompt, points, sample) => ({ marks, prompt, points, sample });

  const networks = {
    bus: {
      label: 'Bus', nodes: { A: [54, 30], B: [240, 30], C: [425, 30], a: [54, 90], b: [240, 90], c: [425, 90], l: [22, 90], r: [458, 90] },
      links: ['Aa', 'ab', 'Bb', 'bc', 'Cc', 'la', 'cr']
    },
    star: {
      label: 'Star', nodes: { A: [50, 76], S: [240, 76], B: [430, 76], C: [240, 20], D: [240, 130] },
      links: ['AS', 'SB', 'SC', 'SD'], labels: { S: 'Switch' }
    },
    flood: {
      label: 'Flood warning station', nodes: { A: [38, 126], B: [38, 26], X: [199, 38], Y: [199, 118], H: [402, 78] },
      links: ['AX', 'BX', 'XH', 'YH', 'XY', 'AY'], labels: { H: 'Station' }
    },
    full: {
      // Put D inside the triangle so the six links never suggest a fifth node at a crossing.
      label: 'Full mesh', nodes: { A: [87, 24], B: [393, 24], C: [240, 130], D: [240, 61] },
      links: ['AB', 'AC', 'AD', 'BC', 'BD', 'CD']
    },
    mesh: {
      label: 'Partial mesh', nodes: { A: [40, 75], R: [172, 25], T: [172, 125], U: [302, 75], B: [442, 75] },
      links: ['AR', 'AT', 'RU', 'TU', 'UB']
    },
    hybrid: {
      label: 'Hybrid', nodes: { A: [37, 30], C: [37, 122], L: [140, 70], M: [240, 130], R: [334, 70], B: [442, 30], D: [442, 122] },
      links: ['AL', 'CL', 'LR', 'LM', 'MR', 'RB', 'RD'], labels: { L: 'S1', M: 'S3', R: 'S2' }
    }
  };

  function draw(type, active = [], broken = '', caption = '') {
    const { label, nodes, links, labels = {} } = networks[type];
    const endpoints = link => [...link].map(key => labels[key] || key).join(' to ');
    const accessible = label + ' network. ' + (type === 'bus' ?
      'Three computers A, B and C tap the same cable, terminated at both ends.' :
      'Links: ' + links.map(endpoints).join(', ') + '.' + (broken ? ' Failed link: ' + endpoints(broken) + '.' : ''));
    const lines = links.map(link => {
      const [first, second] = [...link].map(key => nodes[key]);
      const state = link === broken ? ' fault' : active.includes(link) ? ' in-use' : '';
      const line = `<line data-link="${link}" class="wire${state}" x1="${first[0]}" y1="${first[1]}" x2="${second[0]}" y2="${second[1]}"/>`;
      if (state !== ' in-use' || type === 'flood') return line;
      // Bus backbone signals spread both ways from A's tap, including up the receiving branches.
      const reverse = type === 'bus' && ['la','Bb','Cc'].includes(link);
      const angle = Math.atan2(second[1]-first[1], second[0]-first[0])*180/Math.PI + (reverse ? 180 : 0);
      const x = (first[0]+second[0])/2, y = (first[1]+second[1])/2;
      return line + `<path d="M-5 -5l10 5-10 5z" transform="translate(${x} ${y}) rotate(${angle})" class="net-direction"/>`;
    }).join('');
    const devices = Object.entries(nodes).map(([key, [x, y]]) => {
      if (key === 'l' || key === 'r') return `<path class="stop" d="M${x} ${y-8}v16"/>`;
      if (key === key.toLowerCase()) return `<circle class="net-tap" cx="${x}" cy="${y}" r="4"/>`;
      const isSwitch = (type === 'star' && key === 'S') || (type === 'hybrid' && ['L','M','R'].includes(key));
      const name = labels[key] || key;
      if (isSwitch) return diagrams.symbol('switch',x,y+4,{size:.9}) + diagrams.words(type==='star'?x+56:x,y-23,name,'ns-key');
      if (type === 'flood' && ['A','B'].includes(key)) return diagrams.symbol('sensor',x,y,{screen:key});
      if (type === 'flood' && ['X','Y'].includes(key)) return diagrams.symbol('router',x,y) + diagrams.words(x,y,key,'ns-key');
      if (type === 'flood' && key === 'H') return diagrams.symbol('gateway',x,y) + diagrams.words(x,y+25,'Station','ns-key');
      return diagrams.symbol('laptop',x,y,{screen:name,size:.9});
    }).join('');
    let cross = '';
    if (broken) {
      const [first, second] = [...broken].map(k => nodes[k]);
      // On the short vertical spoke, centre the mark between the laptop base and the switch case.
      cross = diagrams.fault((first[0]+second[0])/2, (first[1]+second[1])/2 + (broken==='SC' ? 4 : 0));
    }
    const height = type === 'bus' ? 114 : 154;
    return `<figure><svg class="net-drawing" viewBox="0 0 480 ${height}" role="img" aria-label="${accessible}">${lines}${devices}${cross}</svg><figcaption class="net-caption">${caption}</figcaption></figure>`;
  }

  // Each scenario uses the same sender and destination. The drawing and answer follow the surviving links.
  const faultCases = {
    star: [['No fault', ''], ['A’s link fails', 'AS'], ['C’s link fails', 'SC']],
    mesh: [['No fault', ''], ['A–R fails', 'AR'], ['U–B fails', 'UB']],
    hybrid: [['No fault', ''], ['S1–S2 fails', 'LR'], ['A–S1 fails', 'AL']]
  };

  function findRoute(type, failed) {
    const network = networks[type];
    const queue = [{ at: 'A', nodes: ['A'], links: [] }];
    const seen = new Set(['A']);
    for (let i = 0; i < queue.length; i++) {
      const path = queue[i];
      if (path.at === 'B') return path;
      for (const link of network.links) {
        if (link === failed || !link.includes(path.at)) continue;
        const next = link[0] === path.at ? link[1] : link[0];
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push({ at: next, nodes: [...path.nodes, next], links: [...path.links, link] });
      }
    }
    return null;
  }

  function topologyLab(root) {
    const kind = root.querySelector('[data-layout]');
    const fault = root.querySelector('[data-fault]');
    const canvas = root.querySelector('[data-network]');
    function display(trace = false) {
      const type = kind.value, broken = fault.value;
      const path = findRoute(type, broken);
      const names = type === 'star' ? { S: 'switch' } : networks[type].labels || {};
      const caption = !trace ? 'Predict the path from A to B.' : path ? path.nodes.map(k => names[k] || k).join(' → ') : 'No path connects A to B.';
      canvas.innerHTML = draw(type, trace && path ? path.links : [], broken, caption);
    }
    function setFaults() {
      fault.innerHTML = faultCases[kind.value].map(([label, value]) => `<option value="${value}">${label}</option>`).join('');
      display();
    }
    kind.onchange = setFaults;
    fault.onchange = () => display();
    root.querySelector('[data-trace]').onclick = () => display(true);
    root.querySelector('[data-network-reset]').onclick = () => { kind.value = 'star'; setFaults(); };
    setFaults();
  }

  function serviceLab(root) {
    const model = root.querySelector('[data-sharing]');
    const offline = root.querySelector('[data-offline]');
    const output = root.querySelector('[data-provider-result]');
    function display(send = false) {
      const server = model.value === 'server';
      output.innerHTML = diagrams.provider(server, offline.value, send);
    }
    model.onchange = offline.onchange = () => display();
    root.querySelector('[data-send]').onclick = () => display(true);
    root.querySelector('[data-provider-reset]').onclick = () => { model.value = 'server'; offline.value = 'none'; display(); };
    display();
  }

  function cloudLab(root) {
    const location = root.querySelector('[data-hosting]');
    const outage = root.querySelector('[data-outage]');
    const output = root.querySelector('[data-cloud-result]');
    function show(check = false) {
      const remote = location.value === 'remote';
      const blocked = outage.value === 'service' || (remote && outage.value === 'internet');
      const explanation = !check ? 'Predict whether the desk can open the saved order.' : blocked ? (outage.value === 'service' ? 'The service is down. A working link cannot supply the saved order.' : 'The off-site server is running, but the shop has lost its route to it.') : remote ? 'The desk reaches the provider over the internet and retrieves the order.' : 'The desk can reach the on-site service across the working shop LAN.';
      output.innerHTML = diagrams.cloudAccess(remote, outage.value, check) + `<p class="net-state">${explanation}</p>`;
    }
    location.onchange = outage.onchange = () => show();
    root.querySelector('[data-retrieve]').onclick = () => show(true);
    root.querySelector('[data-cloud-reset]').onclick = () => { location.value = 'remote'; outage.value = 'none'; show(); };
    show();
  }

  const slides = [];
  function lesson(unit, id, title, extra) { slides.push({ id, unit, title, ...extra }); }
  function paper(unit, id, title, key) { lesson(unit, id, title, { paper: key }); }

  lesson(1, 'why-network', 'Why connect devices to a network?', {
    visual: '<p>Eight workshop computers store copies of a pattern for cutting fabric. The supervisor updates just one file.</p>',
    frames: [
      frame(diagrams.workshop(0), 'Each desk stores a separate pattern. How many more files must change before every desk holds version 2?'),
      frame(diagrams.workshop(1), 'A network links devices so they can exchange data. All desks can read the same master file while its server is reachable.'),
      frame(diagrams.workshop(2), 'How does sharing reduce the number of printers needed? Predict what happens to the desks’ print jobs if the shared printer goes offline.')
    ], lines: ['A link carries signals representing bits. Devices follow agreed rules to send and interpret them.']
  });
  lesson(1, 'lan-wan-sites', 'Local area networks and wide area networks', {
    reference: {
      file: 'network-purpose-lan-wan-analogy.png',
      alt: 'Cutaway of a school computer room with a link across the landscape to another site.',
      caption: 'Find the desks in one building. Trace the link that leaves the site.'
    },
    frames: [
      frame(diagrams.campuses(0), 'A local area network (LAN) covers a limited area under one organisation’s control. The switch connects devices. A wireless access point (WAP) lets a wireless device join that LAN.'),
      frame(diagrams.campuses(1), 'Each campus router connects its LAN to another network. The carrier’s long-distance link joins the two LANs into a wide area network (WAN).'),
      frame(diagrams.campuses(2), 'A LAN can be wired or wireless. A school can more easily secure links it owns. Which link makes this a WAN?'),
      frame(diagrams.campuses(3), 'Predict each outcome before advancing. Point to the links each request would need. Which request needs the broken carrier link?'),
      frame(diagrams.campuses(4), 'The printing path stays inside North. To fetch the remote file, the campus router would need the failed inter-city link.')
    ]
  });
  lesson(1, 'network-scope-summary', 'Network benefits and LAN/WAN differences', {
    visual: '<ul class="ns-benefits"><li>Shared printer → fewer printers to buy.</li><li>One shared file → staff update it once and authorised users can read the current version.</li></ul>'+table(['Feature', 'LAN', 'WAN'], [
      ['Area', 'A limited area, such as one campus.', 'A large area, often connecting LANs in different towns or countries.'],
      ['Ownership', 'Usually dedicated to and owned by one organisation.', 'Links may be privately owned or supplied by a carrier.']
    ]), lines: ['One administrator can manage backups for all computers. A carrier sells connections. Its virtual link joins the campuses even though other customers share its equipment. Heavy traffic may slow it down. What stops if that link fails?']
  });
  paper(1, 'paper-e2d01', 'Knowledge recall · A delivery company', 'E2D01');
  lesson(1, 'server-requests', 'Client–server requests and responses', {
    visual: '<p>A station keeps one current list of empty lockers. Two ticket desks can reserve lockers. Who should update the list?</p>',
    frames: [
      frame(diagrams.reservations(0), 'Desk A is the client. It requests locker 12 and waits for a reply. The dashed arrow shows the message. The cables carry it through the switch.'),
      frame(diagrams.reservations(1), 'The server checks that locker 12 is free, then updates its own record. Both desks consult that same list.'),
      frame(diagrams.reservations(2), 'The server replies to Desk A, which displays the confirmation. A web browser can also act as a client. Which device updated the shared record?')
    ]
  });
  lesson(1, 'peer-roles', 'Peer-to-peer roles', {
    visual: '<p>Bea shares only her owl photo. Arun shares only his fox. Viewing a photo does not share it.</p>',
    frames: [
      frame(diagrams.peerRoles(0), 'Both peers run file-sharing software. Follow the arrows to identify the requester and provider. Trace the cables through the switch.'),
      frame(diagrams.peerRoles(1), 'The roles reverse for the fox photo. Which peer now provides the file? Neither laptop is a dedicated file server.'),
      frame(diagrams.peerRoles(2), 'The cables are intact, but Bea is offline. Only Bea shares the owl photo. Which file could a third peer still obtain?')
    ]
  });
  lesson(1, 'service-outage', 'Service models and file availability', {
    visual: '<p>Laptop A needs the only shared map. Find its provider before sending a request.</p><div class="net-settings"><label>Sharing model<select data-sharing><option value="server">Client–server</option><option value="peers">Peer-to-peer</option></select></label><label>Offline device<select data-offline><option value="none">None</option><option value="server">Library server</option><option value="peer-b">Laptop B</option></select></label><button data-send>Send request</button><button data-provider-reset>Reset</button></div><div data-provider-result aria-live="polite"></div>',
    mount: serviceLab, lines: ['Try both models with laptop B offline, then with only the server offline. Which requests fail?']
  });
  lesson(1, 'model-selection', 'Choosing a network service model', {
    visual: table(['Requirement', 'Choice', 'Reason in this setting'],[
      ['A worker leaves. Revoke their login at all 60 library desks.', 'Client–server', 'One account service can change permissions for all desks. Separate peer accounts would require many edits.'],
      ['Three photographers exchange files occasionally. No central accounts are needed.', 'Peer-to-peer', 'They can share directly from their laptops and avoid buying and running a dedicated file server.']
    ]), lines: ['If the single library server fails, all desks depending on it lose access. In the photographers’ group, availability depends on the individual peer holding each file.']
  });
  lesson(1, 'service-models-summary', 'Client–server and peer-to-peer compared', {
    visual: table(['Feature', 'Client–server', 'Peer-to-peer'],[
      ['Roles', 'Clients request. A server processes requests and returns results.', 'Each peer can both request and supply resources.'],
      ['Management', 'One service can apply permissions and back up shared records centrally.', 'Each owner controls their shared files. Coordinating backups takes work.'],
      ['Cost and failure', 'A dedicated server costs money. A failed single server prevents use of its service.', 'A small group can share existing devices. A file can disappear when its only provider leaves.']
    ]), lines: ['To identify roles, name the devices and trace one request and its reply. To justify a model, select a property and connect it to a specific requirement.']
  });
  paper(1, 'paper-e011', 'Paper practice · Mobile banking', 'E011');
  paper(1, 'multiplayer-game', 'The multiplayer game', 'S25GAME');
  lesson(1, 'model-choice-transfer', 'Transfer task · The craft fair', {
    task: task(3, 'Four artists show previews on their own laptops. They can tolerate a preview disappearing when its artist leaves. They also take orders at any desk. Every desk must see one current stock list. Recommend a network model for each service and justify the different choices.', ['Previews: peers can supply their own images directly.', 'Orders: clients request changes from a central stock service.', 'Connect each choice to the stated availability or consistency requirement.'], 'Use peer-to-peer sharing for previews. Each artist can supply their own images until they leave. Use client–server for orders. Each desk sends changes to one stock server, so all desks can consult the same current record.')
  });
  lesson(1, 'client-processing', 'Thin and thick clients: where the work happens', {
    visual: '<p>Two surveyors measure distances. The chip marks the processor (CPU) running the map app.</p>',
    frames: [
      frame(diagrams.survey(0), 'The thin client sends two points and displays 5 km. Which device stores the map and calculates the distance?'),
      frame(diagrams.survey(1), 'Both links fail. Locate the app and map in each diagram. Who can measure a new distance?'),
      frame(diagrams.survey(2), 'The thick client has both the app and the map locally. The thin client needs a reply from the server.')
    ]
  });
  lesson(1, 'client-types-summary', 'Thin and thick clients compared', {
    visual: table(['Map tool', 'Thin client', 'Thick client'],[
      ['App', 'Server calculates. Client displays the result.', 'Laptop calculates locally.'],
      ['Map file', 'On the server.', 'On the laptop.'],
      ['Link lost', 'No new result from the server.', 'Can use the local app and map.'],
      ['Updates', 'Update the app on the server.', 'Update each local copy.']
    ]), lines: ['The thin client relies on the server for processing and map storage. Could the thick client work offline if its only map were on the server?']
  });
  paper(1, 'paper-e012', 'Paper practice · Examination marking', 'E012');
  lesson(1, 'clients-transfer', 'Transfer task · The cave survey', {
    task: task(3, 'A cave team needs to calculate slopes underground without a network link. Back at the station, a researcher has a powerful laptop but runs a remote mapping application that sends back a display. Classify the client needed underground and the station client for this application. Explain your reasoning.', ['Thick client underground, with a local application and data.', 'Local processing lets the calculation continue without the link.', 'At the station the application runs remotely, so the laptop acts as a thin client for this task.'], 'Use a thick client underground. It can calculate slopes from locally stored readings using its local application when there is no link. The station laptop acts as a thin client for the mapping application because the remote server runs it and returns the display.')
  });

  lesson(2, 'network-topology', 'Network topology: devices and links', {
    visual: diagrams.hosts(),
    lines: ['A host sends or receives data. A node is a connection point in the network, such as a host or a switch.', 'For transmission, data can be divided into pieces called packets. Each carries addressing information. On a local link, a frame carries the data and a local destination address.', 'A topology is the layout of nodes and links. Draw the links first, then trace how the data can reach the named host.']
  });
  lesson(2, 'bus-path', 'Bus topology and the shared backbone', {
    frames: [
      frame(draw('bus', [], '', 'A, B and C attach to one main cable.'), 'Each computer has a network interface connecting it to the main cable, the backbone. A terminator at each end absorbs signals to prevent reflections.'),
      frame(draw('bus', ['Aa', 'la', 'ab', 'bc', 'cr', 'Bb', 'Cc'], '', 'A transmits one frame addressed to B.'), 'Each interface has a local address. Unicast sends a frame to one address. B and C both see the signal and check the destination.'),
      frame(draw('bus', ['Bb'], '', 'B accepts the frame. C ignores it.'), 'If C starts sending while A is transmitting, signals can overlap. All devices share this channel.')
    ], lines: ['A bus uses relatively little cable. A break in the backbone can disrupt the segment, so many devices can lose communication together.']
  });
  lesson(2, 'star-path', 'Star topology and switch forwarding', {
    frames: [
      frame(draw('star', [], '', 'Every outside node has its own link to the centre.'), 'A switch joins devices on a LAN. A port is a connection on the switch. Here it already knows which port leads to B.'),
      frame(draw('star', ['AS'], '', 'A → switch'), 'A sends the frame to the central switch. The destination address identifies B as its intended recipient. Each device has its own link, so a new device needs only a spare port and a cable.'),
      frame(draw('star', ['SB'], '', 'Switch → B'), 'The switch reads B’s local hardware address and forwards the frame to B’s port. Separate two-way links avoid collisions on a shared backbone.'),
      frame(draw('star', ['AS', 'SB'], 'SC', 'C’s own link fails. A → switch → B still works.'), 'A single fault is easy to isolate by testing the affected port and cable. Predict the effect of a failed switch. All outside nodes depend on it.')
    ]
  });
  lesson(2, 'mesh-path', 'Full and partial mesh topologies', {
    frames: [
      frame(draw('full', ['AB'], '', 'Four nodes. Six links. A reaches B directly.'), 'A full mesh gives each pair a dedicated link. Unlike a bus, other stations need not see the transmission. Does this direct link pass through C or D?'),
      frame(draw('mesh', ['AR', 'RU', 'UB'], '', 'A → R → U → B'), 'A partial mesh connects only some pairs directly. Which two nodes receive and relay the message from A to B?'),
      frame(draw('mesh', ['AT', 'TU', 'UB'], 'AR', 'A → T → U → B'), 'If A–R fails, the network can select an alternative path. A node with spare ports can add a neighbour without disconnecting existing links.'),
      frame(draw('mesh', [], 'UB', 'U–B fails. Which node is isolated?'), 'B has only one link in this partial mesh. Extra paths elsewhere cannot repair B’s missing connection.')
    ], lines: ['Adding a fifth node to a full mesh needs four new links. Separate links let independent pairs transmit at the same time, avoiding the shared backbone’s contention.']
  });
  lesson(2, 'hybrid-path', 'Hybrid topology: joining different layouts', {
    frames: [
      frame(draw('hybrid', [], '', 'Two local stars connect through a mesh of switches.'), 'A and C have links to switch S1. B and D have links to S2. The three switches have links forming a triangle.'),
      frame(draw('hybrid', ['AL', 'LR', 'RB'], '', 'A → S1 → S2 → B'), 'The local stars supply access. The switches select one usable path between them.'),
      frame(draw('hybrid', ['AL', 'LM', 'MR', 'RB'], 'LR', 'A → S1 → S3 → S2 → B'), 'Assume the switches activate this spare route without a loop. It adds another link to the path.'),
      frame(draw('hybrid', [], 'AL', 'A loses its only link.'), 'Removing A’s link has a different result. Between-switch redundancy cannot help a host reach its first switch.')
    ], lines: ['A hybrid combines topology types. Identify the component layouts and trace a complete path across their boundary.']
  });
  lesson(2, 'topology-fault-lab', 'Topology experiment: which path survives?', {
    visual: '<div class="net-settings"><label>Topology<select data-layout><option value="star">Star</option><option value="mesh">Partial mesh</option><option value="hybrid">Hybrid</option></select></label><label>Broken connection<select data-fault></select></label><button data-trace>Trace A to B</button><button data-network-reset>Reset</button></div><div data-network aria-live="polite"></div>',
    mount: topologyLab, lines: ['Try each fault with the sender and receiver fixed. Before tracing, point to every link you expect the data to use. An available path is used if one remains.']
  });
  lesson(2, 'topology-design', 'Choosing a topology from the requirements', {
    visual: table(['Link requirement', 'Design response', 'Consequence'],[
      ['A repair bench tests three devices on one short shared cable. Only one transmits at a time.', 'A bus fits the existing backbone.', 'It uses little extra cable. A backbone fault can stop the whole bench.'],
      ['Two labs need cheap local host connections and a spare path between buildings.', 'Use a local star in each lab and a mesh between their switches.', 'The hybrid spends extra cable on the links that must survive a single inter-building fault.']
    ]), lines: ['A demand for easy expansion favours an available switch port. A demand that every pair stay connected after a link failure calls for an actual alternate path for that pair.']
  });
  function routeIcon(kind, description, path, hostY, nodes, switches = []) {
    return `<svg class="ns-topology" viewBox="0 0 110 48" role="img" aria-label="${kind}. ${description}">` +
      `<path d="${path}" fill="none" stroke="#18513d" stroke-width="2.5"/>` +
      nodes.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#18513d"/>`).join('') +
      switches.map(xy => diagrams.symbol('switch',...xy,{size:.32})).join('') +
      [12,98].map((x,i) => `<circle cx="${x}" cy="${hostY}" r="11" fill="#18513d"/>` +
        `<text x="${x}" y="${hostY+5}" fill="white" text-anchor="middle" font-size="15">${i?'B':'A'}</text>`).join('') +
      '</svg>' + kind;
  }

  lesson(2, 'topology-paths-summary', 'Bus, star, mesh and hybrid paths compared', {
    visual: '<div class="ns-route-table">' + table(['Topology', 'Path from A to B', 'Cost or failure'], [
      [routeIcon('Bus', 'Three hosts share a backbone with a terminator at each end.',
        'M2 31V45 M2 38H108 M108 31V45 M12 14V38 M55 14V38 M98 14V38',14,[[55,14]]),
        'A shared backbone carries the frame. B accepts it.', 'Less cable. A backbone break may interrupt the whole segment.'],
      [routeIcon('Star', 'Four independent links to one switch.',
        'M12 24H55 M98 24H55 M55 5V24 M55 43V24',24,[[55,5],[55,43]],[[55,24]]),
        'A switch sends a frame for a known B to its port.', 'A broken spoke isolates one host. A failed centre disconnects all.'],
      [routeIcon('Mesh', 'Two paths from A share the last link to B.',
        'M12 24L40 6L70 24L40 42Z M70 24H98',24,[[40,6],[40,42],[70,24]]),
        'Use a direct or relayed path.', 'Extra links cost more but can provide a spare path.'],
      [routeIcon('Hybrid', 'Two local stars joined by three interconnected switches.',
        'M12 12L36 21L12 42 M98 12L74 21L98 42 M36 21H74L55 41Z',12,[[12,42],[98,42]],[[36,21],[74,21],[55,41]]),
        'Follow each layout and its connecting links.', 'A spare link protects only the paths it can replace.']
    ]) + '</div>',
    lines: ['Draw and label a star using two tablets and a wireless router. Its access point is built in.']
  });
  paper(2, 'paper-e013', 'Knowledge recall · The design office', 'E013');
  paper(2, 'paper-e2d02', 'Knowledge recall · University computers', 'E2D02');
  paper(2, 'paper-ps2star', 'Paper practice · A new classroom', 'PS2STAR');
  lesson(2, 'topology-transfer', 'Transfer task · A flood warning station', {
    task: { sampleDiagram: '<div class="net-sample-map">' + draw('flood', ['AY'], '', 'Solid: existing links · Dashed: new A–Y') + '<button data-enlarge>Enlarge diagram</button></div>',
      ...task(4, 'Sensors A and B each have one cable to relay X. Relays X and Y each have a cable to the warning station and a cable to each other. Sensor A must still reach the station if any one cable fails. Only one new cable can be fitted: A–Y or B–Y.\nSketch the links, choose the new cable and explain why the other choice is insufficient. Trace a working route when A–X fails and another when X’s cable to the station fails. Assume the relays can select a working path.', ['Add A–Y to give A two independent ways out.', 'Adding B–Y would still leave A isolated after A–X fails.', 'When A–X fails, A → Y → station works.', 'When X’s station cable fails, A → X → Y → station works. A → Y → station also works.'], 'I would add A–Y. Adding B–Y would leave A dependent on its single cable to X. If A–X fails, the report goes from A to Y to the station. If X loses its station cable, X can relay A’s report to Y, which still has a direct link to the station.') }
  });

  lesson(3, 'cloud-resources', 'Cloud computing: requesting a resource', {
    visual: '<p>A print shop needs four extra processors for Friday’s catalogue. Most weeks they would sit idle.</p>',
    frames: [
      frame(diagrams.cloudResources(0), 'Cloud computing supplies resources on demand across a network. The provider allocates processing capacity to this job.'),
      frame(diagrams.cloudResources(1), 'The cloud application runs on physical machines. The shop retrieves the print files and can release the extra capacity.'),
      frame(diagrams.cloudResources(2), 'The shop can also request storage. It saves the files remotely and can pay for more capacity as its archive grows.')
    ]
  });
  lesson(3, 'cloud-deployment', 'Public and private cloud infrastructure', {
    reference: {
      file: 'public-private-cloud-analogy.png',
      alt: 'Cutaway server racks in several tenant areas beside equipment reserved for one organisation.',
      caption: 'Who can use each pool? Rack count does not tell you.'
    },
    visual: diagrams.deployment(),
    lines: ['A hospital can run a private cloud to control its own backups. A password on a file does not make the cloud private.']
  });
  lesson(3, 'cloud-dependence', 'Cloud access and service failure', {
    visual: '<div class="net-settings"><label>Order system<select data-hosting><option value="remote">Off-site public cloud</option><option value="local">On-site private cloud</option></select></label><label>Fault<select data-outage><option value="none">None</option><option value="internet">Shop internet link fails</option><option value="service">Order service fails</option></select></label><button data-retrieve>Open saved order</button><button data-cloud-reset>Reset</button></div><div data-cloud-result aria-live="polite"></div>',
    mount: cloudLab, lines: ['The desk has no local copy. The shop LAN works. Test the same internet outage at both locations.', 'An off-site private cloud would also need a working route to its host.']
  });
  lesson(3, 'cloud-backup', 'Cloud storage, backup and recovery', {
    frames: [
      frame(diagrams.backup(false), 'The last backup ran at 14:00. The working file is deleted at 14:20. Write down the recoverable version and the work to repeat.'),
      frame(diagrams.backup(true), 'Restore v2. Repeat the 14:10 edit to recreate v3. Saving a working copy does not create a separate backup.')
    ], lines: ['Check backup frequency and retention. An outage can block access even when the office link works. Moving a large archive takes upload time and may require file conversion if providers use incompatible formats.']
  });
  lesson(3, 'cloud-comparison-summary', 'Cloud computing benefits and drawbacks', {
    visual: '<div class="ns-pair ns-lists"><section><h2>Benefits</h2><ul><li>Authorised users can share one file from any connected device.</li><li>Extra storage can be allocated without buying more local disks.</li><li>The provider can maintain hardware and keep recovery copies.</li></ul></section><section><h2>Drawbacks</h2><ul><li>A failed internet link can block access to a remote service.</li><li>More storage or processing can bring higher recurring fees.</li><li>Recovery depends on what the provider backs up and how often.</li></ul></section></div>',
    lines: ['A free storage allowance may run out. A provider security failure can expose files. Switching providers may require conversion. An editor has 500 files in a format the new service cannot open. Explain two costs of moving.']
  });
  paper(3, 'paper-e014', 'Knowledge recall · Restaurant files', 'E014');
  lesson(3, 'cloud-models-summary', 'Public and private clouds: justifying the choice', {
    visual: table(['What the organisation needs', 'Property to select', 'How to write the consequence'], [
      ['Low initial cost for short bursts of work', 'A public provider shares infrastructure across customers.', 'A course provider can serve distant learners online and rent extra capacity only during peak demand.'],
      ['Exclusive resources and control of recovery', 'A private cloud is dedicated to one organisation.', 'If it manages the service, the organisation sets access rules, chooses backup times and allocates storage to its teams.']
    ]), lines: ['For a comparison with a local server, name the changed dependency. If the outside link fails, an on-site LAN user can still reach a working local server.', 'A private deployment managed in-house also requires staff and capacity planning. State who manages the example you are evaluating.']
  });
  paper(3, 'paper-ps2public', 'Paper practice · Selling online courses', 'PS2PUBLIC');
  paper(3, 'paper-ps2private', 'Paper practice · Employee storage', 'PS2PRIVATE');
  lesson(3, 'cloud-transfer', 'Transfer task · A publisher’s archive', {
    task: task(4, 'A publisher stores its archive on cloud servers reserved for its editors. Its password-protected photo shop shares a second provider’s servers with other companies. The office has no local copy and reaches both sites only over the internet. Classify and justify each deployment. Would moving the archive to the second provider restore access during an office internet outage? Explain.', ['The exclusive editors’ environment is private because it serves one organisation.', 'The photo shop uses a public cloud because the provider offers shared infrastructure to multiple customers.', 'File passwords govern access and do not determine the deployment.', 'Both options are off-site. The office still needs a working route to the remote copy.'], 'The editors use a private cloud dedicated to their organisation. The shop uses a public cloud offered to many customers, even though its photos require a password. Moving the archive between remote providers would still leave the disconnected office without a route to the latest file.')
  });

  const additions = {
    PS2STAR: {
      label: '9618/11 · Oct/Nov 2023 · 2(d)', marks: 2,
      prompt: 'A new classroom is being set up with 20 computers and a switch.\nExplain one advantage of implementing a star topology instead of a bus topology in the new classroom.',
      points: ['One mark for a relevant advantage, such as easier expansion, fault isolation or resilience to a link failure.', 'One mark for a matching explanation. For expansion, connect a new computer directly to a spare switch port. For resilience, explain why other computers can continue working.'],
      sample: 'An individual cable fault causes less disruption in the classroom. Each computer has its own link to the switch, so the other computers can continue communicating when one link fails.'
    },
    PS2PUBLIC: {
      label: '9618/13 · Oct/Nov 2023 · 3(a)(i–ii)', marks: 6,
      prompt: 'A company sells online Computer Science courses to students in different countries. The courses are stored on a public cloud.\n(i) Explain why the company uses a public cloud to store these courses. [2]\n(ii) Describe two disadvantages of storing data on a public cloud compared to storing data on a server in a Local Area Network (LAN). [4]',
      points: ['(i) Up to two points. The courses must be available online to prospective learners. Sharing provider infrastructure with other customers can lower costs.', '(ii) Up to two marks per distinct disadvantage. Link loss of control to reliance on the provider for storage, security or backups.', 'Other pairs include requiring a reliable internet connection to reach remote data, and recurring provider charges compared with using an owned local server.'],
      sample: '(i) The provider shares infrastructure between customers, so the course company can make its courses available online at lower infrastructure cost.\n(ii) The company has less control over backups because the provider operates the storage. Staff need a reliable internet link to retrieve the remote courses. On a working LAN they could still reach a local server during an internet outage.'
    },
    PS2PRIVATE: {
      label: '9618/13 · May/June 2024 · 5(a)(i–ii)', marks: 4,
      prompt: 'A multimedia design company has an office with a LAN (local area network). The LAN can have up to 20 devices connected with cables and other devices connected using wireless access. The company has private cloud storage for its employees to store their work.\n(i) Define the term private cloud. [1]\n(ii) Describe the benefits to the company of using private cloud storage instead of public cloud storage. [3]',
      points: ['(i) A remote service or storage facility dedicated to this company.', '(ii) Up to three points. An internally managed deployment reduces reliance on an outside provider. The company can control privacy/security and backups.', 'It can tailor storage capacity or sharing arrangements to its own requirements.'],
      sample: '(i) This cloud provides remote storage exclusively for the design company.\n(ii) If it manages the private cloud itself, the company can set its own access rules, choose its own backup schedule and allocate more storage to the design teams with the largest files.'
    }
  };
  for (const [id, entry] of Object.entries(additions)) {
    entry.qp = ['papers/' + id.toLowerCase() + '-qp.png'];
    entry.ms = ['papers/' + id.toLowerCase() + '-ms.png'];
  }
  window.NetworkExtraPapers = additions;
  window.NetworkSlides = slides;
})();
