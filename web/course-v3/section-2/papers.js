// Projection text is paired with the local original extracts. Points and samples are written for this lesson.
(() => {
  'use strict';

  function drawnNetwork() {
    const devices = [
      ['Router', 65, 24, 'M105 44L185 84'], ['Server', 225, 24, 'M225 44V84'], ['Printer 2', 385, 24, 'M345 44L265 84'],
      ['Printer 1', 65, 104, 'M126 104H164'], ['Computer 1', 385, 104, 'M324 104H286'],
      ['Computer 4', 65, 184, 'M105 164L185 124'], ['Computer 3', 225, 184, 'M225 164V124'], ['Computer 2', 385, 184, 'M345 164L265 124']
    ];
    function node(name, x, y) {
      return '<g><rect x="' + (x - 61) + '" y="' + (y - 20) + '" width="122" height="40" rx="5"/>' +
        '<text x="' + x + '" y="' + y + '">' + name + '</text></g>';
    }
    return '<svg class="sample-diagram" role="img" aria-label="Each of four computers, two printers, one server and one router has its own link to the switch." viewBox="0 0 450 208">' +
      devices.map(([, , , wire]) => '<path d="' + wire + '"/>').join('') +
      devices.map(([name, x, y]) => node(name, x, y)).join('') + node('Switch', 225, 104) + '</svg>';
  }

  function sheets(id, kind, indexes) {
    const stem = id.startsWith('E2D') ? 's2-' + id.toLowerCase() : id.toLowerCase();
    return indexes.map(index => 'papers/' + stem + '-' + kind + '-' + index + '.png');
  }

  function paper(id, label, marks, prompt, points, sample, options = {}) {
    return { label, marks, prompt, points, sample,
      qp: sheets(id, 'qp', options.qp || [1]), ms: sheets(id, 'ms', options.ms || [1]),
      table: options.table };
  }

  window.CommunicationPapers = {
    E2D01: paper('E2D01', '9618/12 · May/June 2025 · 6(a)', 2,
      'A company has multiple sites in different cities. The company has drivers who deliver products to customers. Each driver can connect to the company’s WAN (Wide Area Network) whilst out of the office using a smartphone.\nState two ways that a WAN is different to a LAN (Local Area Network).',
      ['Compare geographical area on both sides.', 'Compare the ownership of the transmission media, or compare shared and dedicated infrastructure. Give two distinct differences.'],
      'A WAN links devices over a wider geographical area. A LAN usually covers a single site. A company WAN can use a carrier’s links between cities, whereas the company usually owns the links within its LAN.'),
    E011: paper('E011', '9618/11 · May/June 2024 · 5(a)', 4,
      'A bank allows customers to access their accounts using an application that they can download onto a device such as a smartphone.\nThe system that allows customers to access their accounts using the application is a client-server model. Describe the roles of the different devices in this model.',
      ['Identify the server in the bank. Describe the requests it handles.', 'Identify the client in this system. Describe the request it sends or what it does with the response.'],
      'The bank’s computer is the server. It processes requests for account information. The customer’s smartphone is the client. Its app requests the balance and displays the bank’s reply.'),
    E012: paper('E012', '9618/12 · May/June 2024 · 3(b)', 4,
      'An assessment board scans exam papers and stores the digitised papers on a server. Exam markers download the digitised papers to mark. The exam markers then upload the mark for each paper.\nThe exam markers use software that operates as a thin-client to mark the exam papers. Complete the table by identifying two characteristics of a thin-client. Describe how each characteristic will be used in this software.',
      ['Each row earns one mark for a characteristic and one for its matching use.', 'Examples include limited permanent local storage linked to papers held on the server, or server dependence linked to marking stopping during a server outage.'],
      '1. Little permanent local storage is needed. The examiner’s computer displays a paper while the server keeps the stored copy.\n2. The client depends on the server for processing. If the server goes down, the examiner cannot use the marking software.',
      { qp: [1, 2], table: { headings: ['Thin-client characteristic', 'Description of use in this software'], rows: [['', ''], ['', '']] } }),
    E013: paper('E013', '9618/13 · May/June 2024 · 5(b)', 2,
      'A multimedia design company has an office with a LAN (local area network). The LAN can have up to 20 devices connected with cables and other devices connected using wireless access.\nPart of the internal structure of the wired LAN is a star topology. Explain how packets are transmitted between two devices in a star topology.',
      ['Trace the first link from the sender to the central device.', 'Give the central device’s address check and its onward transmission to the receiver.'],
      'The sender sends the packet along its link to the switch. The switch examines the destination address on the frame and forwards it on the link to that device.', { qp: [1, 2] }),
    E2D02: paper('E2D02', '9618/13 · May/June 2023 · 2(b)(i–ii)', 4,
      'A university has two sites. Each site has several computer rooms. The computers are all connected as a WAN (wide area network).\nThe network uses different topologies in different areas of the sites. In one building there are five computers connected in a mesh topology.\n(i) Describe what is meant by a mesh topology. [2]\n(ii) Give two advantages of using a mesh topology instead of a bus topology. [2]',
      ['(i) Connected nodes have multiple possible routes. Nodes can relay traffic towards the receiver. Two relevant features earn two marks.', '(ii) Give two distinct advantages. Alternative routes can survive a link failure, and separate links reduce contention compared with one shared bus.'],
      '(i) Nodes have links to other nodes. A message can reach a destination by different routes via relay nodes.\n(ii) If one link fails, traffic can use a surviving route. Separate links also reduce collisions compared with a shared bus.', { qp: [1, 2], ms: [1, 2] }),
    E014: paper('E014', '9618/12 · Oct/Nov 2025 · 8(a)(i–ii)', 4,
      'A restaurant accesses software and stores data using cloud computing.\n(i) Give two benefits of storing data using cloud computing. [2]\n(ii) Give two drawbacks of using cloud computing. [2]',
      ['(i) Any two accepted benefits, such as access from connected devices, easier collaboration or readily increased capacity.', '(ii) Any two accepted drawbacks, such as loss of access during an internet outage, provider downtime, transfer delays or further charges for more space.'],
      '(i) Staff can access the files from different internet-connected devices. The restaurant can increase storage as its records grow.\n(ii) Loss of its internet connection can stop staff reaching the files. Buying more cloud storage adds ongoing cost.'),
    E015: paper('E015', '9618/13 · Oct/Nov 2024 · 9(b)', 4,
      'A computer is connected to a Local Area Network (LAN) that connects to a Wide Area Network (WAN). Copper cable can be used to transmit data in a network.\nComplete the table by identifying and describing two other transmission media that can be used to transfer data in the WAN.',
      ['One mark for each medium and one for the matching way data is transmitted.', 'The scheme accepts fibre with light pulses, and radio waves or microwaves with electromagnetic transmission at suitable frequencies.'],
      'Fibre-optic cable — pulses of light travelling along a fibre represent data.\nRadio waves — the transmitter varies an electromagnetic radio signal to carry the data to a receiver.', { qp: [1, 2], table: { headings: ['Transmission medium', 'Description'], rows: [['', ''], ['', '']] } }),
    E2D03: paper('E2D03', '9618/11 · Oct/Nov 2023 · 2(a–b)', 6,
      'A school has a Local Area Network (LAN).\n(a) The LAN connects to the internet using a router. Describe the function of a router in a network. [3]\n(b) Complete the following table by writing the purpose of each of these other hardware devices used to support the LAN. [3]',
      ['(a) Up to three points. A routing answer can cover inspecting the destination IP address, consulting a routing table and forwarding the packet towards the destination.', '(b) One purpose each. A switch connects devices and forwards locally. A WAP provides radio access. A bridge connects compatible LAN segments.'],
      '(a) The router reads the destination IP address. It consults its routing table and forwards the packet along the selected link towards that network.\n(b) Switch — forwards frames between LAN devices. WAP — gives wireless devices access to the wired LAN. Bridge — links two LAN segments using the same link protocol.',
      { table: { headings: ['Hardware device', 'Purpose'], rows: [['Switch', ''], ['Wireless Access Point (WAP)', ''], ['Bridge', '']] } }),
    E016: paper('E016', '9618/12 · May/June 2023 · 1(d)', 3,
      'A company has a LAN (local area network). Computers can be connected using Ethernet.\nDescribe what is meant by Ethernet.',
      ['Any three accepted features. Ethernet specifies rules for transmission over wired networks and carries data in frames.', 'A frame contains addressing and error-checking data. CSMA/CD is another accepted feature for shared half-duplex Ethernet.'],
      'Ethernet is a family of communication protocols for wired network links. It sends data in frames, which include source and destination MAC addresses.', { qp: [1, 2] }),
    E017: paper('E017', '9618/12 · Oct/Nov 2023 · 7(c)', 3,
      'A Local Area Network (LAN) contains four devices: a router, two laptop computers and a server.\nState three tasks performed by devices to deal with collisions when using the Carrier Sense Multiple Access / Collision Detection (CSMA/CD) protocol in a network.',
      ['Any three accepted actions. Monitor the channel and transmit only when it is idle.', 'On detecting a collision, stop the attempted frame or signal the collision. Select a random backoff interval and retry after waiting.'],
      'Listen to the shared channel. Transmit only when it is idle. If a collision is detected, stop sending the frame.', { qp: [1, 2] }),
    E018: paper('E018', '9618/13 · Oct/Nov 2024 · 9(c)', 4,
      'A computer is connected to a Local Area Network (LAN) that connects to a Wide Area Network (WAN).\nThe computer on the LAN is used for real-time video conferences, where people connected to the internet communicate in real-time using video and audio. Explain how bit streaming is used in a real-time video conference.',
      ['Up to four points. The sender compresses the sound and pictures and transmits bits continuously to a media server.', 'The server sends the stream to the receiving buffer. It holds arriving data until the device reads and processes it for playback.'],
      'The sender compresses the audio and video and sends a continuous series of bits to a media server. The server forwards the stream to the receiver’s buffer. The device plays data from the buffer as later bits arrive.', { qp: [1, 2] }),
    E019: paper('E019', '9618/12 · May/June 2024 · 3(c)(ii)', 2,
      'An assessment board scans exam papers and stores the digitised papers on a server. Exam markers download the digitised papers to mark. The exam markers then upload the mark for each paper.\nData transmitted on the internet passes through multiple different systems. Describe the role of the PSTN (Public Switched Telephone Network) in the transmission of data through the internet.',
      ['Any two accepted points, such as the use of different types of telephone line, conversion when a link needs another signal form, or the path through switching centres and service providers.'],
      'The PSTN carries signals over telephone lines through switching centres towards the service provider. Different line types can require conversion of the digital data to a signal suitable for that link.', { qp: [1, 2, 3] }),
    E2D04: paper('E2D04', '9618/12 · May/June 2025 · 6(b)', 4,
      'A company has multiple sites in different cities. The company has drivers who deliver products to customers. Each driver can connect to the company’s WAN (Wide Area Network) whilst out of the office using a smartphone.\nThe smartphones use the cell phone network to connect to the WAN. Explain how data is transmitted using the cell phone network.',
      ['Up to four points from the cellular arrangement and transmission. Coverage is divided into cells. A base station has a transmitting and receiving antenna.', 'Data travels between phone and base station using low-power radio. Several devices can communicate with a base station at the same time.'],
      'Coverage is divided into cells. A base station in the cell transmits and receives using its antenna. The driver’s phone exchanges data with it by low-power radio. The base station can serve several users at once.', { qp: [1, 2] }),
    E020A: paper('E020', '9618/12 · Oct/Nov 2023 · 7(a)', 2,
      'A Local Area Network (LAN) contains four devices: a router, two laptop computers and a server.\nThe server has the IP address 192.168.3.2. Explain why this is not an IPv6 address.',
      ['Any two accepted distinctions. The given address has four groups and uses dots. The full IPv6 form has eight groups separated by colons. IPv4 has 32 bits and IPv6 has 128.'],
      'The address has four groups of decimal digits separated by dots. It is a 32-bit IPv4 address. An IPv6 address has 128 bits and uses hexadecimal groups separated by colons.'),
    E020B: paper('E020', '9618/12 · Oct/Nov 2023 · 7(b)(iii)', 4,
      'Subnetting can be used to separate a network into logical segments.\nDescribe two other reasons why subnetting is used in a network.',
      ['Give two distinct uses and develop each one. Separating a network into logical segments is already given.', 'For example, connect performance to keeping local traffic inside a segment. Connect easier management to narrowing down where a fault lies.'],
      'Keeping local traffic within its subnet reduces traffic reaching other segments, lowering congestion there. Subnets also make faults easier to investigate because the administrator can narrow the search to the affected segment.', { qp: [2], ms: [2] }),
    E020D: paper('E020', '9618/12 · Oct/Nov 2023 · 7(d)', 4,
      'The following incomplete table contains types of IP addresses and their descriptions. Complete the table by writing the missing types of IP addresses and the missing descriptions.',
      ['One mark per missing cell. Direct internet access indicates public. The supplied internal LAN description indicates private.', 'Static refers to an address that stays fixed. A dynamically assigned address can change when the device rejoins.'],
      '1. Public IP address.\n2. An assigned address that remains fixed when the device rejoins the network.\n3. Private IP address.\n4. An address assigned to the device that may change when it rejoins.', { qp: [3], ms: [3], table: { headings: ['Type of IP address', 'Description'], rows: [['', 'An IP address that is assigned to a device to allow direct access on the internet'], ['Static IP address', ''], ['', 'An IP address used for internal LAN communication only'], ['Dynamic IP address', '']] } }),
    E2D05: paper('E2D05', '9618/11 · Oct/Nov 2025 · 7(c)', 4,
      'Web browsers use Internet Protocol (IP) addresses.\nA user types a Uniform Resource Locator (URL) into the address bar of a web browser to access a web page. Explain how the web browser uses the URL to access the web page.',
      ['Up to four distinct steps. Split the URL into components. Use the domain name in a DNS query and receive its IP address.', 'Connect to the web server at that address, request the resource and render the result. The scheme also accepts appropriate cache steps.'],
      'The browser separates the host and path in the URL. It looks up the host name using DNS and receives an IP address. It connects to the web server at that address and requests the resource at the given path. It renders the returned page.', { qp: [1, 2] }),
    S25GAME: {
      label: '9618/13 · May/June 2025 · 3(c)', marks: 4,
      prompt: 'The computer program allows users to play a game in a virtual world. Users can play the game from any computer with internet access using a web browser. The game allows users to interact with other users.\nExplain the reasons why the statement ‘This computer game uses a client-server model’ is correct.',
      points: ['Up to four distinct points. The browser acts as a client and sends requests over the internet. A web server holds the players’ data.', 'The server processes a game action, updates the game state and returns its result to the player.'],
      sample: 'Each player’s browser is a client. It sends the player’s move as a request to the web server. The server holds the players’ data, applies the move to the game state and sends the updated result back.',
      qp: ['papers/s25game-qp.png'], ms: ['papers/s25game-ms.png']
    },
    S25DRAW: {
      label: '9618/12 · May/June 2025 · 6(d–e)', marks: 7,
      prompt: '(d) The main office for the company has four wired computers, one server, two printers, one central switch and a device providing a single point of access for the internet. The network is set up as a star topology. Draw the topology for the main office network. Label all devices. [4]\n(e) Describe the role of a switch in a network. [3]',
      points: ['(d) Draw the server directly linked to the switch. Draw all four labelled computers directly linked to the switch.', 'Show a direct connection for each printer to the switch, server or a computer. Connect a labelled router or modem directly to the switch or server.', '(e) Up to three points. A switch provides a central connection, stores MAC addresses, receives data and forwards it to the intended recipient.'],
      sampleDiagram: drawnNetwork(),
      sample: '(d) The router provides the office’s single point of internet access.\n(e) The switch provides a central point of connection. It stores devices’ MAC addresses against ports and sends a received frame with a known destination to the corresponding port.',
      qp: ['papers/s25draw-qp.png'], ms: ['papers/s25draw-ms.png']
    }
  };
})();
