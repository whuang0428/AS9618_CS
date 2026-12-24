(() => {
  'use strict';

  const models = window.Section2Models;
  const drawing = window.TransportDiagrams;
  const slides = [];
  const section = (unit, id, title, details) => slides.push({ unit, id, title, ...details });
  const teach = (unit, id, title, visual, ...lines) => section(unit, id, title, { visual, lines });
  const steps = (unit, id, title, visual, frames, ...lines) => section(unit, id, title, { visual, frames, lines });
  const summary = (unit, id, title, visual, ...lines) => section(unit, id + '-summary', title, { kicker: 'Answer writing', visual, lines });
  const paper = (unit, id, title, key) => section(unit, id, title, { paper: key });
  const task = (unit, id, title, marks, prompt, points, sample) => section(unit, id, title, { task: { marks, prompt, points, sample } });

  function table(headings, rows) {
    return '<table><thead><tr>' + headings.map(h => '<th scope="col">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function figure(name, alt, caption, annotation) {
    return `<figure class="tr-figure"><div class="tr-medium"><img src="media/${name}.webp" alt="${alt}">${annotation}</div><figcaption>${caption}</figcaption></figure>`;
  }
  function mediaTable(headings, rows) {
    return '<div class="tr-media-table">' + table(headings, rows) + '</div>';
  }
  function frame(html, note) { return { html, note }; }
  function hardware(id, title, key, ...lines) {
    const connections = key === 'bridge' ? drawing.powerline() : '';
    teach(4, id, title, window.HardwarePhotos.figure(key, connections), ...lines);
  }

  teach(4,'signal-carriers','Transmission media',
    figure('transmission-media-analogy','A coaxial copper cable, an optical fibre and two radio dishes, from left to right.',
      '<h2>Send the same message</h2><p>A bit is a binary value. To send bits, a transmitter varies a physical signal. The receiver reads the changes and recovers the data.</p>',
      '<div class="tr-carriers"><span>Coaxial cable</span><span>Optical fibre</span><span>Radio link</span></div>'),
    'The copper conductor carries electrical signals. Light pulses travel along the fibre. Radio waves travel between the dishes.',
    'A transmission medium is the path that carries the signal. A wired path follows a cable. A wireless path crosses space.');
  teach(4,'copper-and-fibre','Copper cable and fibre-optic cable',
    mediaTable(['Medium','How data travels','A link it suits'],[
      ['Copper','A motor can disturb electrical signals and cause bit errors. In twisted-pair cable, the twists reduce interference.','A short run to a fixed till can use existing copper ports.'],
      ['Fibre-optic','A light source sends pulses along a glass or plastic core. A detector receives them.','Electrical interference from a nearby motor does not affect the light pulses.']
    ]), 'Both need a cable route. Fibre can support high data rates over long runs with low signal loss. Installing optical equipment at each end adds cost.',
    'An installer offers cheap copper and costlier fibre beside a factory motor. Say which property would justify paying more.');
  teach(4,'radio-wifi','Radio waves and Wi-Fi',
    drawing.wifi(),
    'The tablet and access point send and receive electromagnetic waves. Changes in the radio signal encode data. Wi-Fi is a set of standards for wireless local networks.',
    'Within coverage the tablet can move. Distance, thick walls and other transmitters on the channel can weaken the signal or reduce the usable data rate.',
    'Nearby receivers may pick up a radio transmission. Authentication restricts who joins and encryption protects the data they might intercept.');
  teach(4,'microwave-link','Terrestrial microwave links',
    figure('microwaves-diagram','A dashed arrow traces a clear line of sight across the valley from the transmitting dish on the left to the receiving dish on the right.',
      '<h2>Two fixed sites</h2><p>The dashed arrow traces a narrow beam of high-frequency radio waves across the valley. The receiver needs a clear line of sight to the transmitter.</p>',
      drawing.radioPath(false)),
    'A microwave link can cross the valley without trenching a cable. A ridge blocking the beam may require a relay on higher ground.',
    'Wi-Fi also uses radio frequencies in the microwave range. Here the fixed link uses directional dishes to reach a particular site.');
  teach(4,'satellite-relay','Satellite uplink and downlink',
    figure('satellites-diagram','Two dashed arrows trace a microwave uplink from the left ground station to the satellite and a downlink to the ship. A faint line connects the satellite to a separate station on the right.',
      '<h2>Beyond coastal coverage</h2><p>Follow the dashed arrows. The satellite receives the microwave uplink from shore and relays the signal to the ship on the downlink. The faint line serves another ground station.</p>',
      drawing.radioPath(true)),
    'A wide coverage area can reach isolated users without a cable to shore. The terminal needs a suitable view of the satellite.',
    'Compare two links at 10 Mbit/s. A higher orbit usually means a longer path. The first bit and the reply take longer to travel, even at the same bit rate.');
  summary(4,'transmission-media','Transmission media compared',
    mediaTable(['Name the medium','Describe the signal','Use the property in a reason'],[
      ['Copper cable','Electrical changes along a conductor','Short fixed link with inexpensive compatible ports.'],
      ['Fibre-optic cable','Pulses of light along a core','Long, high-capacity link through an electrically noisy area.'],
      ['Wi-Fi radio','Modulated electromagnetic waves on a radio frequency','A moving terminal can stay connected within coverage.'],
      ['Terrestrial microwave','Directional radio beam between dishes','Connect fixed sites with clear sight across an obstacle to cabling.'],
      ['Satellite link','Radio uplink, relay and downlink','Reach a remote terminal. Account for the extra travel time.']
    ]), 'For “describe how”, name what varies and where it travels. For “justify”, connect one property to the condition in the question.');
  paper(4,'paper-e015','Knowledge recall · Alternative transmission media','E015');
  teach(4,'wired-wireless-choice','Wired and wireless access in one LAN',
    drawing.shopLan(),
    'Ethernet sets rules for sending frames on a wired LAN over copper or fibre. The fixed scanner has its own cable to the switch. The handheld can move within radio coverage. Both use the stock server.');
  summary(4,'wired-wireless','Wired and wireless networks compared',
    table(['Condition','How to connect a property to the user'],[
      ['Mobility or connector','Radio reaches a moving device within coverage. A device with only Wi-Fi can still join.'],
      ['Interference or load','A dedicated cable avoids contention on a crowded radio channel, so a large transfer can finish sooner.'],
      ['Installing a link','Without a new cable or port per user, staff can quickly add different devices or switch between phones and laptops.'],
      ['Exposure','A cable confines the signal to a physical path. Radio can be received nearby, so protect the connection and its data.']
    ]), 'When both options are offered, identify who benefits from each and explain how. Use the actual equipment, location or traffic in the question.');
  paper(4,'university-connections','Connections at two university sites','X2WIRE');
  task(4,'hospital-link-transfer','Connecting two hospital buildings',4,
    'Buildings on opposite banks need a link for large scans. Trenching is prohibited. The rooftops have clear line of sight. Each scanner already has a wired LAN connection. Choose a link between the roofs and justify it. A new building later blocks that path. Explain what must change.',
    ['Choose a directional terrestrial microwave link between the roofs.','Radio crosses the river without laying a cable.','The aligned dishes have the required clear path at first.','Use a relay with two clear paths, move the antennas, or choose a viable alternative route once the beam is blocked.'],
    'I would align microwave dishes on the two roofs. The beam can cross the river without a trench because the dishes can see one another. If the new building blocks it, I would add a relay with a clear path to each roof.');

  hardware('network-interfaces','Wired network interface card (NIC)','nic',
    'Follow outgoing data from the computer through this card to the cable. The card converts bits into signals and recovers bits from incoming signals.',
    'A MAC (Media Access Control) address identifies an interface for local delivery.');
  hardware('wireless-interface','Wireless network interface card (WNIC)','wnic',
    'This card gives a desktop computer a wireless connection. The computer can still have a separate wired interface. Each interface can have a different MAC address.');
  hardware('wireless-access-point','Wireless access point (WAP)','wap',
    'Trace a message from a tablet’s WNIC to this access point and out to a wired server. What part of the path is lost if the access point’s uplink is unplugged?');
  teach(4,'switch-draw','Switch, server and router connections',
    drawing.star(), 'Draw one cable from each end device to a separate switch port. A network printer connects directly. A host computer or file server can also share an attached printer.',
    'Here the switch connects directly to the internet router. In a different setup, a server configured as a gateway forwards traffic from the LAN to a router on the internet side.');
  steps(4,'switch-learning','Switch forwarding and the MAC address table',
    '<p>A <b>frame</b> carries local data. Its header names both MAC addresses. A, B and C represent addresses.</p>',
    drawing.switchFrames());
  hardware('bridge-hardware','Network bridge','bridge',
    'The two adapters carry Ethernet frames between rooms over the building’s power lines.',
    'A bridge joins LAN segments using compatible frame formats, such as two Ethernet segments. It uses learned MAC addresses to decide which frames need to cross.');
  steps(4,'bridge-repeater','Bridge filtering and forwarding',
    '<p>Known table: A and B are on port 1, C is on port 2. A sends a frame on the left segment.</p>',[
      frame(drawing.bridge(false),'Destination B is on the incoming side. B receives the frame on its own segment. The bridge filters it, keeping it off the right segment.'),
      frame(drawing.bridge(true),'Change just the destination to C. The table places C on the other side, so the bridge forwards one copy through port 2.')
    ]);
  hardware('repeater-hardware','Network repeater','repeater',
    'This Ethernet hub is a multiport repeater. A signal entering one port is regenerated and sent out of the other ports. Predict what happens on those ports even if only one station is the intended receiver.');
  teach(4,'repeater-signal','Signal regeneration by a repeater',
    drawing.repeater(), 'Read from left to right. Pulses representing the same bit pattern have weakened along the cable. If the pattern is still readable, the repeater regenerates and retransmits it.',
    'A bridge selects frames for the other segment. A repeater extends signal reach, including on a link carrying a frame intended for a different device.');
  hardware('router-hardware','Router network interfaces','router',
    'A frame uses the MAC address of the next local interface. Inside it, the packet carries the IP (Internet Protocol) address of the final destination. The router uses that IP address to choose the exit.');
  steps(4,'router-next-hop','Router and next-hop forwarding',
    '<p>W and E connect the router to two LANs. Here <b>/24</b> means the first three numbers of the IP address must match the network.</p>',[
      frame(drawing.routerPanel('west',false),'A packet from the west has destination 10.2.0.7. Match that address to a network in the table. Which interface should carry it out?'),
      frame(drawing.routerPanel('west',true),'The destination matches 10.2.0.0/24. The router puts the packet in a new frame for link E and forwards it to the eastern LAN.'),
      frame(drawing.routerPanel('east',false),'A reply arrives for 10.1.0.9. Which interface should it leave by? A gateway can also run a firewall to filter incoming packets.'),
      frame(drawing.routerPanel('east',true),'10.1.0.9 is west, so use W. Now imagine a longer route, West → R1 → R2 → remote LAN. R1 sends to R2, its next hop. If R2 fails, R1 needs another route, perhaps via R3.')
    ]);
  summary(4,'lan-hardware','LAN hardware and router roles',
    table(['When the question asks about…','Write the action and its object'],[
      ['Joining a link','A NIC connects a host to a network. A WNIC uses radio. A WAP connects wireless clients to the LAN. A cable carries the signal along a fixed path.'],
      ['Providing a service','A server receives client requests and supplies the requested service or resource.'],
      ['Within a LAN','A switch learns source MAC addresses and ports. It forwards a known unicast destination through the matching port. A bridge filters or forwards frames between LAN segments.'],
      ['Distance or another network','A repeater regenerates a weak signal. A router looks up the destination IP in its routing table and forwards to the next hop. Routes can change as links fail.']
    ]), 'For each device, name its input and its next action.');
  paper(4,'paper-e2d03','Knowledge recall · Devices on a computer network','E2D03');
  paper(4,'main-office-wiring','The main office network','S25DRAW');
  task(4,'segment-transfer','Two rooms on one LAN',3,
    'A frame from Studio A is addressed to another known computer in Studio A. A device between A and B must keep that frame out of Studio B. A different link has a signal too weak to travel the remaining distance. Name the device that solves each problem and explain the first decision.',
    ['A bridge (or a suitably configured switch) can filter traffic between the studio segments.','It uses the known destination MAC location to keep this local frame from crossing to B.','A repeater regenerates the weak signal on the other link.'],
    'Use a bridge between the studio segments. Its table places the destination MAC on the incoming side, so it does not forward this frame to B. Use a repeater on the weak link.');

  const ethernetFrame = models.ethernetFields('A', 'B');
  steps(5,'ethernet-frame','Ethernet frames',
    '<p>Ethernet carries frames on wired LANs. A sends one to B.</p>' +
    '<p class="tr-frame-caption">Untagged Ethernet II frame · Simplified, not to scale. A and B represent MAC addresses.</p>', [
      frame(drawing.ethernetStrip(ethernetFrame), 'Find the sender and the recipient. Which MAC address does the switch learn?'),
      frame(drawing.ethernetStrip(ethernetFrame, 'Source MAC'), 'The frame arrives on port 1. The switch learns that source A is on port 1.'),
      frame(drawing.ethernetStrip(ethernetFrame, 'Destination MAC') + table(['Field', 'Use'], [
        ['Destination MAC', 'Look up the port for B.'],
        ['Source MAC', 'Learn that A is on port 1.'],
        ['EtherType', '0x0800 identifies IPv4.'],
        ['Payload + pad', 'Add padding after short packets to reach 46 bytes.'],
        ['Frame check sequence (FCS)', 'Discard the frame if the CRC check fails.']
      ]), 'The destination comes first. The switch looks up B and sends the frame via port 3.')
    ]);
  teach(5,'ethernet-modes','Shared and switched Ethernet',
    table(['At the same instant', 'Shared half-duplex cable', 'Full-duplex link to a switch'], [
      ['One end sends a frame', 'The other end listens on the shared channel.', 'The switch can receive on this link while transmitting a frame back.'],
      ['Both ends begin to transmit', 'Signals overlap. The damaged frames must be retried.', 'Send and receive paths carry the two frames simultaneously.'],
      ['Where contention occurs', 'All stations on the shared cable compete for time.', 'Frames for the same busy output can queue in the switch.']
    ]),
    'CSMA/CD applies to shared half-duplex Ethernet. A busy switch output can still queue frames on a modern network.');
  steps(5,'collision-sequence','CSMA/CD collision detection and retry',
    '<p><b>Carrier Sense Multiple Access with Collision Detection.</b> The grey line is one shared half-duplex cable. The arrow tips show how far each signal has travelled.</p>',
    drawing.collisionStates('together','different').map(state => frame(drawing.collisionDrawing(state),state.note)));
  function option(value, label) { return '<option value="' + value + '">' + label + '</option>'; }
  function choose(name, label, choices) {
    return '<label>' + label + '<select name="' + name + '">' + choices.map(([value, name]) => option(value,name)).join('') + '</select></label>';
  }
  function labControls(contents) {
    return '<form class="tr-lab"><div class="tr-lab-controls">' + contents + '</div><div class="tr-readout" aria-live="polite"></div>' +
      '<div class="tr-lab-controls"><button type="button" data-tr-prev>Previous event</button><button type="button" data-tr-next>Next event</button><button type="button" data-tr-reset>Reset experiment</button></div></form>';
  }

  function mountTrace(root, traceFor, describe) {
    const form = root.querySelector('.tr-lab');
    const advance = form.querySelector('[data-tr-next]');
    const previous = form.querySelector('[data-tr-prev]');
    let step = 0;
    function draw() {
      const trace = traceFor(form.elements);
      const state = trace[step];
      form.querySelector('.tr-readout').innerHTML = describe(state, step, trace.length, form.elements, trace[step-1]);
      advance.disabled = step >= trace.length - 1;
      previous.disabled = step === 0;
    }
    form.onchange = () => { step = 0; draw(); };
    advance.onclick = () => { step++; draw(); };
    previous.onclick = () => { step--; draw(); };
    form.querySelector('[data-tr-reset]').onclick = () => { form.reset(); step = 0; draw(); };
    draw();
  }
  section(5,'collision-lab','CSMA/CD timing experiment',{
    visual: labControls(
      choose('timing','When does B listen?', [['together','Before A’s signal arrives'],['later','After A’s signal arrives']]) +
      choose('backoff','Backoff after a collision', [['different','Different slots'],['same','Same slot']])
    ),
    lines: ['Follow the arrow tips on one cable. Change when B listens, then try equal delays after a collision.'],
    mount(root) {
      mountTrace(root, fields => drawing.collisionStates(fields.timing.value,fields.backoff.value),
        (state, i, length) => '<h2>Event ' + (i+1) + ' of ' + length + ' · ' + state.name + '</h2>' +
          drawing.collisionDrawing(state) + '<p>' + state.note + '</p>');
    }
  });
  summary(5,'ethernet','Ethernet and CSMA/CD',
    table(['If asked to…','Points to connect'],[
      ['Describe Ethernet','Wired LAN devices follow common rules. Data travels in frames containing local source and destination MAC addresses, a payload and an error check.'],
      ['State tasks on a shared link','Sense, transmit when idle and monitor. On collision, jam and stop. Pick a random delay, sense again and retry. Repeated collisions widen the delay range up to a limit.'],
      ['Explain a limitation','A sender must detect a collision while transmitting. Signal travel time limits cable length. More competing senders mean more retries, greater energy use and unpredictable delays. No station has automatic priority.']
    ]), 'An urgent alarm shares a busy cable. Why can a random delay reduce a repeat collision yet fail to guarantee prompt delivery?');
  paper(5,'paper-e016','Knowledge recall · The company LAN','E016');
  paper(5,'paper-e017','Knowledge recall · A network communication channel','E017');
  task(5,'studio-traffic','Two studio networks',3,
    'Audio desks A and B start sending together on an old shared link. Both detect a collision and choose the same retry delay. Explain what may happen next. A second studio has separate full-duplex links to a switch. Does it need the same procedure? Give a reason.',
    ['Equal delays can lead both stations to sense idle and retry at the same time, causing another collision.','The second studio does not require CSMA/CD for its full-duplex links.','Each desk has a separate switch link with independent transmit and receive directions.'],
    'The equal waits can lead A and B to retry together and collide again. The second studio does not need CSMA/CD. Each desk has a separate full-duplex link, so both directions can carry data simultaneously.');
  steps(5,'bit-streaming','Bit streaming and the receiver buffer',
    '<p>A listener opens a long audio programme. A and B are two successive media segments. What can the player do while the rest is still in transit?</p>',[
      frame(drawing.mediaDelivery(false,0), 'The server sends segment A first. Bit streaming transfers a continuous, ordered sequence of bits over a communication channel.'),
      frame(drawing.mediaDelivery(false,1), 'Segment A reaches the player’s buffer, a temporary store. Playback can start before the whole programme arrives.'),
      frame(drawing.mediaDelivery(false,2), 'Follow B from the server into the buffer while A plays. If delivery slows briefly, the player can use the stored data.')
    ], 'The buffer holds an amount of data. The arrival rate tells us how quickly that amount is replenished.');
  teach(5,'live-and-recorded','Real-time and on-demand bit streaming',
    table(['','Real-time','On-demand'],[
      ['When the source exists','An orchestra is performing now. Sound is captured and sent as it is produced.','A recording already exists. The listener starts when they choose.'],
      ['Control and delay','A listener near the live edge cannot fetch music the orchestra has not played. A large initial buffer adds delay.','The service can send later recorded sections in advance. The listener can usually seek, pause and replay them.']
    ]), 'Both can play while more data arrives. A live service that also records the event can offer a separate replay or rewind feature.');
  summary(5,'streaming-methods','Real-time and on-demand streaming compared',
    table(['Compare', 'Real-time stream', 'On-demand stream'], [
      ['Playback', 'Play in order as further data arrives.', 'Play in order as further data arrives.'],
      ['Material available now', 'Only the part of the event already captured.', 'The entire stored recording.'],
      ['Viewer control', 'A live-only feed follows the event without replay.', 'Select a start point or replay a section once its data arrive.']
    ]),
    'Use the same comparison in both halves of each sentence. A buffer can be used by either method.');
  paper(5,'paper-s24-stream','Knowledge recall · A video doorbell','X2STREAM');
  steps(5,'real-time-chain','Real-time bit streaming through a media server',
    '<p>A guide sends live video of an excavation through a media server. A and B label two successive pieces of video.</p>',[
      frame(drawing.mediaDelivery(true,0), 'The camera captures and encodes the live video as bits. Compression reduces the number of bits to upload. The media server receives A.'),
      frame(drawing.mediaDelivery(true,1), 'The media server relays A to the viewer’s device. The buffer holds A while the camera captures B.'),
      frame(drawing.mediaDelivery(true,2), 'The player decodes and plays A while B travels through the server into the buffer. The viewer can watch before the event ends.')
    ], 'Trace both sides of the media server. Explain what is transmitted, where incoming bits wait and when the viewer sees them.');
  teach(5,'video-bit-rate','Bit rate and broadband speed',
    table(['Quantity','Meaning','Example'],[
      ['Encoded bit rate','Bits needed for one second of media playback.','4 Mbit/s needs 4 million bits each second.'],
      ['Usable arrival rate','Media bits actually delivered to this player per second.','500 kB/s × 8 = 4000 kbit/s = 4 Mbit/s.'],
      ['Buffer level','Amount received and still waiting to play.','8 Mbit stored supplies 2 seconds at 4 Mbit/s if arrivals stop.']
    ]), 'One byte (B) is eight bits. Here k means 1000 and M means 1 000 000. Multiply a rate by time to get an amount.',
    'Other users share the link. Frame addresses and error checks also use bits. This protocol overhead leaves fewer bits per second for the media itself.');
  steps(5,'buffer-balance','Buffer level during playback',
    '<p>A stored video needs 4 Mbit/s. There are 6 Mbit in the buffer when playback begins. Assume enough free space.</p>',[
      frame(drawing.bufferDiagram(0,0,6,12), 'During the first second, 5 Mbit will arrive and 4 Mbit will play. Predict what remains.'),
      frame(drawing.bufferDiagram(5,4,7,12) + '<div class="formula">6 + 5 − 4 = 7 Mbit</div>', 'Now the usable rate drops to 2 Mbit/s for one second. The player still needs 4 Mbit.'),
      frame(drawing.bufferDiagram(2,4,5,12) + '<div class="formula">7 + 2 − 4 = 5 Mbit</div>', 'The buffer hides this shortfall. If 2 Mbit/s continues to arrive, each second of playback uses 2 Mbit of the remaining reserve.'),
      frame('<div class="formula">5 Mbit ÷ 2 Mbit/s = 2.5 s</div>', 'In a continuous-flow estimate the reserve lasts 2.5 more seconds. Then the player must pause to refill or use a lower-bit-rate version.')
    ], 'While playback continues, ending amount = starting amount + data received − data played.');
  section(5,'stream-buffer-lab','Bit rate and buffer experiment',{
    visual: '<p class="tr-rule">New run · Start with 8 Mbit. Receive first. Play a whole second or wait. Restart at 4 Mbit.</p>' + labControls(
      choose('arrival','Usable link capacity (Mbit/s)', [[2,'2'],[4,'4'],[6,'6']]) +
      choose('playback','Encoded media rate (Mbit/s)', [[4,'4'],[2,'2']]) +
      choose('source','Source', [['demand','Recorded'],['live','Live at encoded rate']])
    ),
    lines: ['Predict the first stall. Vary the encoded rate, then try a faster live link.'],
    mount(root) {
      mountTrace(root, fields => models.streamingTrace({ initial:8, threshold:4, download:Number(fields.arrival.value), playback:Number(fields.playback.value), kind:fields.source.value, seconds:8 }),
        (state, i, length, fields, previous) => {
          const limitedByLiveSource = i > 0 && fields.source.value === 'live' && state.arrived < Number(fields.arrival.value);
          const action = { ready:'Ready to play', playing:'Playing', stalled:'Playback stalled', buffering:'Refilling' }[state.state];
          return '<h2>' + i + ' s · ' + action + '</h2>' + drawing.bufferDiagram(state.arrived,state.used,state.buffer) +
            (state.state === 'stalled' ?
              '<div class="tr-stall"><p>Second ' + previous.second + ' completed · ' + previous.used + ' Mbit played, ' + previous.buffer + ' left.</p>' +
              '<p>Second ' + i + ' missed · only ' + state.receivedBuffer + ' Mbit available, ' + fields.playback.value + ' needed.</p></div>' :
              i ? '<p>' + state.before + ' + ' + state.arrived + ' − ' + state.used + ' = ' + state.buffer + ' Mbit</p>' : '') +
            (limitedByLiveSource ? '<p>The link can carry ' + fields.arrival.value + ' Mbit/s, but the live source produces only ' + fields.playback.value + ' Mbit/s.</p>' : '');
        });
    }
  });
  summary(5,'stream-rates','Bit streaming, buffering and bit rates',
    table(['Command','How to organise the answer'],[
      ['Explain a live stream','Capture and encode the media. Send compressed data continuously to the media server. It relays the stream. The receiver buffers arriving data until the player can decode and play it.'],
      ['Predict an interruption','Compare usable arrival with the encoded rate in the same units. If arrival stays lower, the player uses its reserve and eventually stalls. A brief dip can be covered by stored data.'],
      ['Justify a change','Increasing the sustained usable rate or reducing the encoded rate can remove the shortfall. Extra buffering only buys time during a persistent deficit and adds delay to a live event.']
    ]), 'For a numerical answer, state the difference in Mbit/s first. Reserve (Mbit) ÷ deficit (Mbit/s) gives the time in seconds while playback continues.');
  paper(5,'paper-e018','Knowledge recall · A video conference','E018');
  task(5,'commentary-transfer','Live sports commentary',4,
    'A listener has 12 Mbit buffered. A live commentary needs 3 Mbit/s, but the link now delivers only 250 kB/s of usable media data. Use decimal units. If both rates stay constant, how much longer can playback continue without a pause? Explain one change that would let playback continue for the rest of the match.',
    ['250 kB/s × 8 = 2000 kbit/s = 2 Mbit/s.','The buffer loses 3 − 2 = 1 Mbit per second during playback.','12 Mbit ÷ 1 Mbit/s = 12 seconds.','Use an encoded stream requiring at most 2 Mbit/s, or increase the sustained usable arrival rate to at least 3 Mbit/s.'],
    'The link supplies 250 × 8 = 2000 kbit/s = 2 Mbit/s. The deficit is 1 Mbit/s, so the 12 Mbit reserve lasts 12 seconds. A lower-rate commentary encoded at 2 Mbit/s would consume data only as fast as it arrives.');

  window.TransportExtraPapers = {
    X2WIRE: {
      label:'9618/13 · May/June 2023 · 2(d)', marks:4,
      prompt:'Students can connect their devices to the university network using cables or a wireless connection.\n\nExplain the benefits to the students of allowing them to use both wired and wireless connections.',
      qp:['papers/university-qp-1.png','papers/university-qp-2.png'], ms:['papers/university-ms.png'],
      points:['Up to four relevant ideas. Some students have devices that support only one kind of link.',
        'Wired access can provide better performance for an activity such as reading university databases, or experience less interference.',
        'Wireless lets students move within coverage and use their own portable or additional devices. The question asks about the benefit of offering both options.'],
      sample:'A cable can give a student a more consistent connection with less radio interference, so a large database result can arrive faster. Wireless lets students work in different rooms within coverage and connect tablets that have no cable port.'
    },
    X2STREAM: {
      label:'9618/11 · May/June 2024 · 2(e)(i–ii)', marks:3,
      prompt:'The video doorbell allows both real-time and on-demand bit streaming.\n\n(i) State what is meant by bit streaming. [1]\n\n(ii) Give two differences between real-time and on-demand bit streaming. [2]',
      qp:['papers/doorbell-qp-1.png','papers/doorbell-qp-2.png'], ms:['papers/doorbell-ms.png'],
      points:['(i) One point for the continuous, ordered transfer of bits over a communication channel.',
        '(ii) Compare a live source with a recording that exists before viewing. Give a second paired difference, such as following a live-only feed versus replaying a stored recording.'],
      sample:'(i) Bits travel in a continuous, ordered stream along a communication channel.\n(ii) A live view shows the event as it occurs, while on-demand footage was recorded earlier. A live-only view follows the current visitor. With the recording I can replay an earlier visit.'
    }
  };
  window.TransportSlides = slides;
})();
