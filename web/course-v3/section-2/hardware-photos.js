// Marker coordinates are percentages of the displayed photograph, including its crop.
(() => {
  'use strict';
  const photos = {
    nic: {
      model: 'Desktop Ethernet expansion card', size: [1052, 780],
      alt: 'An Ethernet expansion card with exposed gold contacts and a metal bracket holding a rectangular Ethernet socket.',
      features: [
        { point: [65.7, 59.5], badge: [81, 69], name: 'Ethernet socket', detail: 'Once the card is installed, a cable plugs into this socket at the back of the computer.' },
        { point: [26.5, 48.7], badge: [14, 56], name: 'Expansion-slot contacts', detail: 'This gold edge fits a slot inside the computer. It connects the card to the host.' }
      ], author: 'Nixdorf', file: 'Network_card.jpg', license: 'CC BY-SA 3.0', licensePath: 'by-sa/3.0'
    },
    wnic: {
      model: 'D-Link DWL-G520 wireless PCI card', size: [873, 780],
      alt: 'A PCI wireless card with an external aerial on the bracket and gold contacts along the lower edge.',
      features: [
        { point: [8.7, 33.7], badge: [23, 25], name: 'Radio antenna', detail: 'The antenna sends and receives the radio signal. It stays outside the metal computer case.' },
        { point: [79.2, 80], badge: [86, 92], name: 'PCI connector', detail: 'The gold contacts fit a desktop expansion slot. The computer can now communicate over Wi-Fi.' }
      ], author: 'Appaloosa', file: 'D-Link_WLAN_PCI.jpg', license: 'CC BY-SA 3.0', licensePath: 'by-sa/3.0'
    },
    wap: {
      model: 'ZyXEL ZyAIR G-1000 access point', size: [960, 720],
      alt: 'A wall-mounted access point has two antennas and a grey Ethernet uplink entering its top. The small box at the left is a separate power splitter.',
      features: [
        { point: [84, 17.7], badge: [93, 14], name: 'Wireless side', detail: 'The antennas on the wall unit exchange radio signals with nearby wireless clients.' },
        { point: [61, 25], badge: [47, 10], name: 'Wired uplink', detail: 'Follow the grey data cable from the top of the access point through the splitter to the LAN wall socket.' }
      ], author: 'Pelzi', file: 'ZyXEL_ZyAIR_G-1000_and_D-Link_DWL-P50_20060829_2.jpg', license: 'Public domain'
    },
    bridge: {
      model: 'devolo MicroLink dLAN duo powerline bridge', size: [1040, 780],
      alt: 'A blue powerline adapter plugs into a mains socket, with an Ethernet cable plugged into the top of the adapter.',
      features: [
        { point: [60.6, 36], badge: [78, 33], name: 'Ethernet segment', detail: 'The cable connects the local Ethernet segment to one side of the bridge.' },
        { point: [35, 65], badge: [22, 70], name: 'Powerline segment', detail: 'The adapter plugs into a wall socket. Frames cross the building wiring to a compatible adapter at the other end.' }
      ], author: 'Redeemer', file: 'Devolo.JPG', license: 'CC BY-SA 2.5', licensePath: 'by-sa/2.5'
    },
    repeater: {
      model: 'HP EtherTwist Hub/8 multiport repeater', size: [1120, 474],
      alt: 'An eight-port Ethernet hub with a numbered row of twisted-pair sockets. An example incoming port and another port on the shared segment are identified.',
      features: [
        { point: [20.8, 77], badge: [14, 47], name: 'A signal enters port 1', detail: 'Each attached cable is a physical link. The hub receives the signal on the link carrying the transmission.' },
        { point: [46, 77], badge: [54, 43], name: 'Another port on the shared segment', detail: 'The hub regenerates the bit signal onto the other connected links, including this one. It makes no destination MAC lookup.' }
      ], author: 'Zac67', file: 'HP_EtherTwist_Hub8.jpg', license: 'CC BY-SA 4.0', licensePath: 'by-sa/4.0'
    },
    router: {
      model: 'TP-Link Archer A6 router, rear ports', size: [1120, 477],
      alt: 'Rear panel of a home router. The blue WAN socket and yellow LAN sockets are marked separately.',
      features: [
        { point: [31.9, 75], badge: [23, 34], name: 'WAN port', detail: 'Here the blue socket connects towards the service provider. A packet for an external network can leave through this side.' },
        { point: [75.8, 75], badge: [83, 36], name: 'LAN ports', detail: 'The yellow sockets belong to the built-in LAN switch. Hosts on this side use the router as their gateway to other networks.' }
      ], author: 'Paowee', file: 'TP-Link_Archer_A6_Router_(v4)_-_Back_Side.jpg', license: 'CC BY-SA 4.0', licensePath: 'by-sa/4.0'
    }
  };

  function figure(key, connections = '') {
    const p = photos[key];
    const lines = p.features.map(({ point: [x, y], badge: [bx, by] }) =>
      '<line x1="' + x + '" y1="' + y + '" x2="' + bx + '" y2="' + by + '"/>').join('');
    const markers = p.features.map(({ point: [x, y], badge: [bx, by] }, i) =>
      '<i class="hw-pin" style="left:' + x + '%;top:' + y + '%"></i>' +
      '<b class="hw-number" style="left:' + bx + '%;top:' + by + '%">' + (i + 1) + '</b>').join('');
    const keyList = p.features.map((feature, i) =>
      '<li><b class="hw-key" aria-hidden="true">' + (i + 1) + '</b><div><strong>' + feature.name +
      '</strong><p>' + feature.detail + '</p></div></li>').join('');
    const credit = '<a href="https://commons.wikimedia.org/wiki/File:' + p.file + '" target="_blank" rel="noopener">' + p.author + '</a> · ' +
      (p.licensePath ? '<a href="https://creativecommons.org/licenses/' + p.licensePath + '/" target="_blank" rel="noopener">' + p.license + '</a>' : p.license);
    return '<figure class="hardware-photo" data-hardware="' + key + '"><div class="hw-image-col"><div class="hw-image" style="--hw-ratio:' +
      (p.size[0] / p.size[1]) + '"><img src="media/' + key + '-hardware.webp" width="' + p.size[0] + '" height="' + p.size[1] + '" alt="' + p.alt + '">' +
      '<div class="hw-overlay" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">' +
      '<g class="hw-line-outline">' + lines + '</g><g class="hw-line">' + lines + '</g></svg>' + markers + '</div></div>' + connections + '</div>' +
      '<figcaption><strong class="hw-model">' + p.model + '</strong><ol>' + keyList + '</ol>' +
      '<small class="hw-credit">Photo · ' + credit + ' · ' + (key === 'router' ? 'Cropped rear view, numbered labels' : 'Resized, numbered labels') + '</small></figcaption></figure>';
  }
  window.HardwarePhotos = { figure };
})();
