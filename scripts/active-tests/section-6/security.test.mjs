import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

import { chapterRoot as base } from './chapter-root.mjs';
const context = vm.createContext({window:{}, Event});
vm.runInContext(readFileSync(new URL('security.js', base), 'utf8'), context);
const slides = Array.from(context.window.S6Security);
const byId = new Map(slides.map(slide => [slide.id, slide]));

function frames(id, value) {
  const slide = byId.get(id);
  const select = {}, frame = {};
  let resetCount = 0;
  const root = {
    querySelector: selector => selector === 'select' ? select : frame,
    dispatchEvent: e => { assert.equal(e.type, 'restart-frames'); resetCount++; }
  };
  if (slide.mount) {
    const state = {};
    slide.mount(root, state);
    if (value) {
      select.value = value;
      select.onchange();
      assert.equal(state.value, value);
      assert.equal(resetCount, 1);
    }
  }
  return Array.from(slide.frames, (entry, i) => {
    if (!slide.onFrame) return entry.html;
    slide.onFrame(root, i);
    return frame.innerHTML;
  });
}

// Inspect the labelled cells rather than the nearby narration or an answer key.
const withoutTags = value => value.replace(/<[^>]+>/g, '').trim();
function rows(html) {
  const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  return Array.from(body.matchAll(/<tr>([\s\S]*?)<\/tr>/g), row =>
    Array.from(row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g), cell => withoutTags(cell[1])));
}
function checkRows(id, input, expected) {
  const shown = frames(id, input);
  assert.equal(shown.length, expected.length);
  for (let i = 0; i < shown.length; i++) assert.deepEqual(rows(shown[i]).map(row => row.slice(1)), expected[i], id + ' step ' + i);
}

test('disclosure can harm both properties, and Bo’s missing delete right says nothing about editing', () => {
  const rescue = byId.get('rescue-register').task;
  assert.match(rescue.question, /Identify one property/);
  assert.match(rescue.points.join(' '), /Privacy or data security.*club gained unauthorised access/);
  const {sample} = byId.get('two-volunteers').task;
  assert.match(sample, /can read.*lacks permission to delete.*keeps the entry/);
  assert.doesNotMatch(sample, /read(?:ing)?[ -]only/);
});

test('clinic incident and the two independent protection targets stay visible in the correct order', () => {
  const clinic = frames('personal-record');
  assert.deepEqual(clinic.map(html => Array.from(html.matchAll(/data-record-time>([^<]*)</g), m => m[1])), [
    ['14:50','14:50'],['14:50','14:50'],['14:50','14:50'],['14:50','04:50']
  ]);
  const idle = ['No disclosure','None'], disclosed = ['Clerk forwards a copy','V-07 · 14:50'];
  const denied = ['Request denied','None'];
  checkRows('personal-record',null,[[['No request','None'],idle],[denied,idle],[denied,disclosed],[denied,disclosed]]);
  const start = ['East Gate · staff copy','Pass printed: East Gate'];
  const system = ['East Gate · intact staff copy','Program unavailable · no pass'];
  const file = ['East Gate · outsider has a copy','Pass printed: East Gate'];
  checkRows('system-and-data', null, [[start,['—','—'],['—','—']],[start,system,['—','—']],[start,system,file]]);
});

test('both accounts authenticate and only permitted operations change the seat count', () => {
  for (const op of ['Change seat count','Read seat count']) {
    const permission = op === 'Change seat count' ? ['Denied','Allowed'] : ['Allowed','Allowed'];
    const final = op === 'Change seat count' ? ['16 seats','18 seats'] : ['16 seats','16 seats'];
    const waiting = ['Waiting','Waiting'], initial = ['16 seats','16 seats'], authenticated = ['Authenticated','Authenticated'];
    checkRows('account-rights', op, [
      [waiting,waiting,initial],[authenticated,waiting,initial],[authenticated,permission,initial],[authenticated,permission,final]
    ]);
  }
});

test('biometric example keeps the reference fixed and uses the shown threshold for each new capture', () => {
  for (const [input, matches, score, decision] of [['New capture A',44,'88 / 100','ACCEPT'],['New capture B',31,'62 / 100','REJECT']]) {
    const html = frames('biometric-match',input);
    assert.match(html[0],/src="media\/nist-biometric-fingerprints.jpg"/);
    assert.doesNotMatch(html[0],/data-score|data-biometric-decision/);
    assert.equal((html[1].match(/id-spot-sample/g) || []).length,50);
    assert.deepEqual(html.slice(1).map(h => h.match(/data-score>([^<]*)/)[1]), ['—',score,score]);
    for(const h of html.slice(2)) {
      assert.equal((h.match(/id-spot-match/g) || []).length,matches);
      assert.equal((h.match(/id-spot-miss/g) || []).length,50 - matches);
    }
    assert.deepEqual(html.slice(1).map(h => h.match(/data-biometric-decision class="[^"]*">([^<]*)/)[1]),['Pending','Pending',decision]);
  }
});

test('both XOR paths receive the byte the sender actually produced', () => {
  for (const [plain,cipher,other] of [['M','40','L'],['P','5D','Q']]) {
    const result = frames('encryption-keys',plain);
    const bits = h => Array.from(h.matchAll(/class="id-register-row">([\s\S]*?)<\/div>/g), m =>
      Array.from(m[1].matchAll(/<span class="[^"]*">([^<]*)/g),cell=>cell[1]).join(''));
    const original = plain === 'M' ? '01001101' : '01010000', encrypted = plain === 'M' ? '01000000' : '01011101';
    assert.deepEqual(result.map(bits), [[original,'00001101','········'], ...Array(3).fill([original,'00001101',encrypted])]);
    checkRows('encryption-keys',plain,[
      [['—','—'],['—','—']],[['—','—'],['—','—']],[[cipher,'—'],[cipher,'—']],
      [[cipher,plain+' · original'],[cipher,other+' · wrong text']]
    ]);
  }
});

test('a shared account name selects one password check and its two branches have distinct session results', () => {
  const html = frames('password-authentication');
  assert.equal(html.length,3);
  for (const [n,h] of html.entries()) {
    assert.deepEqual(rows(h),[
      ['Account','usher17','usher17'],
      ['Example entry','Cedar-8','Cedar-3'],
      ['Identity check',n?'Match':'Predict',n?'Mismatch':'Predict'],
      ['Session',n===2?'Opened · read only':'Waiting',n===2?'None':'Waiting']
    ]);
    assert.match(h,/data-deck-password/);
  }
});

test('the teacher public-key copy leaves the office pair intact; only ciphertext returns to the office', () => {
  const html = frames('public-key-pair');
  assert.equal(html.length,5);
  for (const [i, h] of html.entries()) {
    const channel = h.match(/<div class="id-key-channel"[^>]*>([\s\S]*?)<\/div>/)[1];
    assert.equal(channel.match(/<samp>([^<]+)<\/samp>/)[1],['Idle','O1.pub','Idle','C7','Idle'][i]);
    assert.doesNotMatch(withoutTags(channel),/O1\.priv|46/);
    const route = channel.match(/<line x1="(\d+)%" x2="(\d+)%" [^>]+marker-end=/);
    assert.deepEqual(route?.slice(1),[undefined,['100','3'],undefined,['0','97'],undefined][i]);
    const [teacher,office] = Array.from(h.matchAll(/<section><h2>[^<]*<\/h2>([\s\S]*?)<\/section>/g),m=>withoutTags(m[1]));
    assert.ok(teacher.includes('Mark 46'));
    assert.equal(teacher.includes('O1.pub'),i >= 1);
    assert.equal(teacher.includes('O1.priv'),false);
    assert.ok(office.includes('O1.pub') && office.includes('O1.priv'));
    assert.equal(teacher.includes('Encrypted C7'),i >= 2);
    assert.equal(office.includes('Received C7'),i >= 3);
    assert.equal(office.includes('Recovered 46'),i >= 4);
  }
  assert.match(byId.get('signature-need').visual, /F-12[\s\S]+Bay 4[\s\S]+F-12[\s\S]+Bay 7/);
});

test('two deliveries retain the signed token and only valid recovery enables a digest comparison', () => {
  for (const [key, recovered, final] of [
    ['Dock public key',['D4','D4'],['D4 = D4 · PASS','D7 ≠ D4 · FAIL']],
    ['Other public key',['Unavailable','Unavailable'],['Key mismatch','Key mismatch']]
  ]) {
    const empty = ['—','—'], pending = ['Pending','Pending'], origin = ['Bay 4','Bay 4'], hash = ['D4 / —','D4 / —'];
    const signed = ['D4 / S1','D4 / S1'], received = ['Bay 4 + S1','Bay 7 + S1'], fresh = ['D4','D7'];
    checkRows('digital-signature-trace',key,[
      [origin,empty,empty,empty,pending],[hash,empty,empty,empty,pending],[signed,empty,empty,empty,pending],
      [signed,received,empty,empty,pending],[signed,received,fresh,empty,pending],[signed,received,fresh,recovered,pending],
      [signed,received,fresh,recovered,final]
    ]);
  }
});

test('two independent firewall policies inspect the same request and count deliveries', () => {
  for (const [port, match, delivered] of [
    ['443',['Allow 443','Default block'],['Delivered · 1','Blocked · 0']],
    ['22',['Default block','Allow 22'],['Blocked · 0','Delivered · 1']]
  ]) {
    const rules = ['Allow 443 only','Allow 22 only'];
    const waiting = ['Waiting','Waiting'], empty = ['—','—'], pending = ['Pending','Pending'];
    const req = ['Port '+port,'Port '+port];
    checkRows('firewall-rules',port,[[rules,waiting,empty,pending],[rules,req,empty,pending],
      [rules,req,match,pending],[rules,req,match,delivered]]);
  }
});

test('a detected file moves into isolation or leaves the PC, while prior spyware disclosure survives removal', () => {
  const result = frames('antivirus-response').map(rows);
  assert.deepEqual(result.map(r=>r[3].slice(1)),[['1','1'],['1','1'],['1','1'],['1','0']]);
  assert.deepEqual(result[1][0].slice(1),['Pattern V1 found','Pattern V1 found']);
  assert.deepEqual(result[2][1].slice(1),['V1 matches','V1 matches']);
  assert.deepEqual(result[3][2].slice(1),['Score.datIsolated store','No fileRemoved from disk']);
  const spy = frames('antispyware-response');
  assert.ok(spy.every(html=>html.includes('Copies retained here: 1')));
  assert.ok(spy.slice(0,3).every(html=>html.includes('1 · running')));
  assert.ok(spy.slice(3).every(html=>html.includes('0 · removed')));
  assert.match(spy[0],/recorded keystrokes.*Keystroke recorder/s);
  assert.ok(spy[4].includes('Key pressed after removal</dt><dd>K typed'));
});

test('threat examples distinguish host replication, external disclosure and DNS redirection', () => {
  const result = frames('virus-and-spyware');
  assert.deepEqual(result.map(html=>(html.match(/class="df-file bad"/g)||[]).length),[1,1,2,2]);
  assert.ok(result[2].includes('1 local log') && result[2].includes('0 logs disclosed'));
  assert.ok(result[3].includes('1 log disclosed'));
  const routes = frames('phishing-pharming');
  const visits = routes.map(html=>Array.from(html.matchAll(/<section class="visit-window">([\s\S]*?)<\/section>/g),m=>withoutTags(m[1])));
  assert.deepEqual(visits.map(pair=>pair.length),[2,2,2,2]);
  assert.ok(visits[0].every(v=>v.includes('Waiting')));
  assert.match(visits[1][0],/Renewal message/);
  assert.match(routes[0],/G is the real gym server’s address.*F is the imitation server’s address/);
  assert.match(visits[1][1],/Member types correct domain name/);
  assert.match(visits[2][0],/renew.example.*F for linked name/);
  assert.match(visits[2][1],/gym.example.*F instead of G/);
  assert.deepEqual(routes.map(html=>Number(html.match(/Visits at F: (\d)/)[1])),[0,0,0,2]);
  assert.ok(visits[3].every(v=>v.includes('F · imitation')));
});

test('students can reach each security summary before its first corresponding independent task', () => {
  for (const [summaries, first] of [
    [['properties-summary','protection-targets-summary'],'paper-e045'],
    [['identity-summary'],'two-volunteers'],
    [['encryption-methods-summary','signature-summary','encryption-signature-summary'],'paper-e6s03'],
    [['firewall-scanners-summary','system-measures-summary'],'paper-e046'],
    [['phishing-pharming-summary','threat-controls-summary','risk-reduction-summary'],'paper-e047'],
    [['system-measures-summary','data-methods-summary'],'paper-e6s04']
  ]) {
    const firstIndex = slides.findIndex(s => s.id === first);
    assert.ok(firstIndex >= 0);
    for (const id of summaries) {
      assert.ok(byId.get(id).summary);
      assert.ok(slides.indexOf(byId.get(id)) < firstIndex);
    }
  }
});

test('each security activity belongs to its teaching page and the original diagram remains complete', () => {
  const groups = {
    'public-key-pair':['shared-key','key-pair','public-key'],
    'signature-summary':['sign-verify','signature-map'],
    'firewall-rules':['firewall'], 'antivirus-response':['antivirus'], 'antispyware-response':['antispyware'],
    'data-methods-summary':['stored-file','access-rights'],
  };
  for (const [id, expected] of Object.entries(groups)) {
    const slide = byId.get(id);
    const markup = (slide.visual || '') + (slide.frames || []).map(frame => frame.html).join('');
    assert.deepEqual([...new Set([...markup.matchAll(/data-s6-activity="([^"]+)"/g)].map(match => match[1]))], expected);
    assert.doesNotMatch(markup,/legacy\/|<iframe/);
  }
  const svg = readFileSync(new URL('media/signature-complete.svg',base),'utf8');
  for (const token of ['s6-signature-map-title','s6-signature-map-description','s6-signature-map-arrow','Teacher’s private key',
    'Message M  +  Signature S','Teacher’s public key','D1 = H(M′)','D2 comes from signature S','YES · MATCH','NO · MISMATCH']) {
    assert.ok(svg.includes(token), token);
  }
});
