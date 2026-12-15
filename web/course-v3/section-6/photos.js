/* Reviewed photographs and screenshots accompany the matching classroom diagrams. */
(() => {
  'use strict';
  const records = {
    "nist-biometric-fingerprints.jpg": {
      "slide": "biometric-examples",
      "title": "Fingerprint ridge patterns",
      "alt": "NIST illustration containing six coloured fingerprint images with visible ridge patterns.",
      "caption": "The six fingerprint images show distinctive ridge patterns. The colours are illustrative. A reader compares features from a fresh capture with a stored template.",
      "credit": "N. Hanacek/NIST",
      "rights": "NIST image reuse policy",
      "source": "https://www.nist.gov/image/biometric-fingerprints-colored",
      "terms": "https://www.nist.gov/copyrights-disclaimers"
    },
    "gufw-firewall.png": {
      "slide": "firewall-rules",
      "title": "Gufw software firewall",
      "alt": "Historical Gufw interface showing the firewall enabled, Deny incoming traffic selected and an empty custom-rule list.",
      "caption": "Gufw configures the computer’s UFW firewall. This historical screenshot shows incoming traffic denied by default, with no custom rules listed.",
      "credit": "hacktolive.org; Wikimedia Commons upload by SF007",
      "rights": "GPL 2 or later. Original image, unchanged.",
      "source": "https://commons.wikimedia.org/wiki/File:GUI_for_Uncomplicated_Firewall.png",
      "terms": "https://commons.wikimedia.org/wiki/File:GUI_for_Uncomplicated_Firewall.png#Licensing",
      "licenseUrl": "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"
    },
    "fortigate-6501f.png": {
      "slide": "firewall-rules",
      "title": "FortiGate hardware firewall",
      "alt": "Photograph of a Fortinet FortiGate 6501F firewall appliance with its model name and network ports visible.",
      "caption": "This FortiGate 6501F appliance is a hardware firewall. Between networks, a firewall applies rules to traffic that passes through it.",
      "credit": "Premeditated / Wikimedia Commons",
      "rights": "CC BY-SA 4.0. Wikimedia supplied this uncropped proportional reduction.",
      "source": "https://commons.wikimedia.org/wiki/File:Fortinet_FortiGate_6501F.png",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0/",
      "originalImage": "https://upload.wikimedia.org/wikipedia/commons/d/dd/Fortinet_FortiGate_6501F.png"
    },
    "clamtk-eicar.webp": {
      "slide": "antivirus-response",
      "title": "ClamTk test-file detection",
      "alt": "ClamTk screenshot with an EICAR test-file detection, Quarantine and Delete buttons, and an Analysis window showing multiple engines’ reports.",
      "caption": "EICAR is a harmless test file, not a real virus. ClamTk shows its detection and a Quarantine action; the open Analysis window lists several engines’ reports.",
      "credit": "Screenshot: VulcanSphere; software: Cisco Talos and dave_m",
      "rights": "GPL 2 or later / Artistic License 1.0.",
      "source": "https://commons.wikimedia.org/wiki/File:ClamTk_6.18.1_screenshot.webp",
      "terms": "https://commons.wikimedia.org/wiki/File:ClamTk_6.18.1_screenshot.webp#Summary",
      "licenseUrl": "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"
    },
    "microsoft-defender-protection-history.png": {
      "slide": "antispyware-response",
      "title": "Windows Security protection history",
      "alt": "Windows Security app showing Protection history and a recovery recommendation, with no detected threat listed.",
      "caption": "Microsoft Defender Antivirus includes anti-spyware protection. Its actions can be reviewed in the Windows Security app; this screenshot shows the history page without a detected threat.",
      "credit": "Microsoft. Used with permission from Microsoft.",
      "rights": "Microsoft screenshot-use permission. The complete screenshot is displayed with proportional resizing.",
      "source": "https://support.microsoft.com/en-us/windows/security/windows-security/protection-history-in-the-windows-security-app",
      "terms": "https://www.microsoft.com/en-us/legal/intellectualproperty/copyright/permissions"
    },
    "simulated-scan-report.svg": {
      "slide": "virus-and-spyware",
      "title": "Simulated scan report",
      "alt": "Fictional scan log. At 09:00 file A was flagged. At 09:05 files A and B were flagged. Neither scan records disclosure.",
      "caption": "Compare two scans of the same files. The second scan flags one additional file. A scan record alone cannot establish how it changed or whether data left the computer.",
      "credit": "AS 9618 classroom illustration",
      "rights": "Original teaching diagram with fictional data.",
      "source": "media/simulated-scan-report.svg"
    },
    "keylogger-example-log.jpg": {
      "slide": "virus-and-spyware",
      "title": "Example keystroke log",
      "alt": "Notepad++ displays a PyKeylogger log with timestamps, Firefox window titles, typed text and Return and Backspace key records.",
      "caption": "This PyKeylogger demonstration log records typed text and application-window titles. Secret recording of this kind can expose private information; this sample is not a record of a victim being attacked.",
      "credit": "FlippyFlink / Wikimedia Commons; PyKeylogger and Notepad++",
      "rights": "Image reuse with attribution; software screenshot under GPL 2 or later.",
      "source": "https://commons.wikimedia.org/wiki/File:Keylogger-software-logfile-example.jpg",
      "terms": "https://commons.wikimedia.org/wiki/File:Keylogger-software-logfile-example.jpg#Licensing",
      "licenseUrl": "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"
    },
    "phishing-apple-email.png": {
      "slide": "phishing-pharming",
      "title": "Imitation account email",
      "alt": "An email impersonating Apple claims the recipient account is locked and displays a Verify Your Account button.",
      "caption": "The email claims the account is locked and asks the reader to verify it. A trusted-looking identity and an urgent request encourage the victim to follow the link.",
      "credit": "Chris Lappas / Wikimedia Commons",
      "rights": "CC BY-SA 4.0. Original image, unchanged.",
      "source": "https://commons.wikimedia.org/wiki/File:Phishing_attempt.png",
      "terms": "https://commons.wikimedia.org/wiki/File:Phishing_attempt.png#Licensing",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "dns-hijack-record.png": {
      "slide": "phishing-pharming",
      "title": "Substituted DNS answer",
      "alt": "A dig lookup for zh.wikipedia.org shows an answer of 199.59.148.106, which the screenshot annotates as belonging to Twitter.",
      "caption": "This published DNS-hijacking record returns an unrelated IP address for the requested domain. It illustrates the changed lookup that can enable pharming; a fake website is not shown.",
      "credit": "CCPSupporter / Wikimedia Commons",
      "rights": "CC BY-SA 4.0. Original image, unchanged.",
      "source": "https://commons.wikimedia.org/wiki/File:DNS_hijack_of_the_Great_Firewall.png",
      "terms": "https://commons.wikimedia.org/wiki/File:DNS_hijack_of_the_Great_Firewall.png#Licensing",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "zenmap-network-scan.png": {
      "slide": "hackers-access",
      "title": "Zenmap service inventory",
      "alt": "Historical Zenmap interface showing a network scan of scanme.nmap.org with port states and detected services.",
      "caption": "Zenmap lists a host’s network services. Such tools can support authorised security testing or help an attacker find targets; this screenshot does not show a successful intrusion.",
      "credit": "Gordon Lyon / Nmap project",
      "rights": "GPL 2 or later. Original image, unchanged.",
      "source": "https://commons.wikimedia.org/wiki/File:Zenmap_2.png",
      "terms": "https://commons.wikimedia.org/wiki/File:Zenmap_2.png#Licensing",
      "licenseUrl": "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"
    }
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = records; return; }

  const viewer = document.querySelector('#photo-viewer');
  const get = selector => viewer.querySelector(selector);
  const picture = get('[data-photo-image]');
  const viewport = get('.photo-viewport');
  const zoom = get('[data-photo-zoom]');
  const safe = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

  function gallery(slideId) {
    const items = Object.entries(records).filter(([,photo]) => photo.slide === slideId);
    if (!items.length) return '';
    return '<aside class="photo-gallery" aria-label="Teaching images">' + items.map(([file,photo]) =>
      '<a class="photo-card" data-photo="' + file + '" href="media/' + file + '" aria-haspopup="dialog" aria-label="Enlarge: ' + safe(photo.title) + '">' +
        '<img src="media/' + file + '" alt="' + safe(photo.alt) + '">' +
        '<span class="photo-card-label">' + safe(photo.title) + '<small aria-hidden="true">Enlarge</small></span></a>').join('') + '</aside>';
  }
  function setZoom(enlarged) {
    viewport.classList.toggle('photo-actual-size', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Fit image' : 'Actual size';
    viewport.scrollTo(0, 0);
  }
  function setLink(selector,url) {
    const anchor = get(selector);
    anchor.hidden = !url;
    if (url) anchor.href = url;
    else anchor.removeAttribute('href');
  }
  document.querySelector('#stage').addEventListener('click', event => {
    const trigger = event.target.closest('a[data-photo]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const meta = records[trigger.dataset.photo];
    get('#photo-heading').textContent = meta.title;
    picture.alt = meta.alt;
    picture.src = trigger.href;
    get('[data-photo-caption]').textContent = meta.caption;
    get('[data-photo-credit]').textContent = meta.credit;
    get('[data-photo-license]').textContent = meta.rights;
    setLink('[data-photo-file]',trigger.href);
    setLink('[data-photo-source]',meta.source);
    setLink('[data-photo-rights]',meta.terms);
    setLink('[data-photo-license-url]',meta.licenseUrl);
    setLink('[data-photo-source-file]',meta.originalImage);
    setZoom(false);
    viewer.showModal();
    viewer.scrollTop = 0;
  });
  zoom.onclick = () => setZoom(zoom.getAttribute('aria-pressed') === 'false');
  get('[data-photo-close]').onclick = () => viewer.close();
  window.S6Photos = {gallery};
})();
