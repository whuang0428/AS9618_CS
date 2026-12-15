/* These local panels run alongside the teaching slide. Closing one keeps its inputs and step. */
(() => {
  'use strict';
  const activities = {
    'shared-key': ['public-key-pair','Shared-key encryption','encryption','overview'],
    'key-pair': ['public-key-pair','Create and share a key pair','key','pair'],
    'public-key': ['public-key-pair','Send a confidential mark','key','encryption'],
    'sign-verify': ['signature-summary','Sign, send and verify a mark','key','signature'],
    'signature-map': ['signature-summary','A complete digital signature','map'],
    'firewall': ['firewall-rules','A single-server firewall','firewall','exam'],
    'antivirus': ['antivirus-response','Scan, detect and respond','antivirus','exam'],
    'antispyware': ['antispyware-response','Scan, detect and remove spyware','antispyware','exam'],
    'stored-file': ['data-methods-summary','Recover an encrypted file','encryption','full'],
    'access-rights': ['data-methods-summary','Permissions on Marks.csv','rights'],
    'parity': ['parity-summary','Edit and check a transmission','parity','byte'],
    'checksum': ['checksum-summary','Calculate and compare checksums','checksum'],
  };
  const panel = document.createElement('dialog');
  panel.id = 'activity-viewer';
  panel.setAttribute('aria-labelledby','activity-title');
  panel.innerHTML = '<header class="dialog-head"><h2 id="activity-title"></h2><button type="button" data-activity-close class="close" aria-label="Close activity" autofocus>×</button></header><div class="activity-body"></div>';
  document.body.append(panel);
  const contents = panel.querySelector('.activity-body');
  const instances = new Map();
  const text = (name,label,value,attributes='') => '<label class="s6-lab-field"><span>'+label+'</span><input data-s6-field="'+name+'" value="'+value+'" '+attributes+'></label>';
  const select = (name,label,values) => '<label class="s6-lab-field"><span>'+label+'</span><select data-s6-field="'+name+'">'+
    values.map(([value,title,selected]) => '<option value="'+value+'"'+(selected?' selected':'')+'>'+title+'</option>').join('')+'</select></label>';
  const navigation = '<div class="s6-lab-stepbar"><span data-s6-progress></span><div class="s6-lab-actions">'+
    '<button type="button" data-s6-action="previous">← Previous step</button><button type="button" data-s6-action="next">Next step →</button><button type="button" data-s6-action="reset">Reset</button></div></div>';
  const xorRecap = '<details class="activity-recap"><summary>How one character is recovered</summary><p>The teaching model applies XOR to each byte. Different bits give 1; equal bits give 0.</p><pre>M (ASCII 77)   01001101\nKey 13         00001101\nXOR result     01000000  (64)\nXOR 13 again   01001101  (M)</pre><p>This small cipher demonstrates reversibility. It does not provide real file security.</p></details>';

  function controls(kind) {
    if (kind === 'encryption') return text('message','Plaintext message','Meet at 8','maxlength="120"') +
      text('key','Encryption key','13','type="number" min="1" max="255" step="1"') +
      text('decryptionKey','Decryption key','13','type="number" min="1" max="255" step="1"');
    if (kind === 'firewall') return select('port','Incoming request',[['443','Website · port 443'],['22','Other service · port 22']]);
    if (kind === 'antivirus') return select('response','After detection',[['quarantine','Quarantine'],['delete','Delete']]);
    if (kind === 'parity') return '<div role="tablist" class="s6-parity-modes" aria-label="Transmission type">'+
      ['byte','block'].map(mode=>'<button type="button" role="tab" id="activity-'+mode+'-tab" data-s6-mode="'+mode+'" aria-controls="activity-parity-grid">'+(mode==='byte'?'Byte parity':'Block parity')+'</button>').join('')+
      '</div><input type="hidden" data-s6-field="mode" value="byte">'+
      select('convention','Agreed parity',[['even','Even'],['odd','Odd']])+
      text('data','Seven data bits','1011001','inputmode="numeric" maxlength="7" pattern="[01]{7}"')+
      '<label class="s6-lab-field"><span>Three seven-bit rows</span><textarea data-s6-field="rows" rows="3" spellcheck="false">1011001\n0110000\n1100011</textarea></label>'+
      select('preset','Transmission errors',[['none','No changed bits'],['single','One changed data bit',true],['double','Two changes in one byte'],['rectangle','Four corners of a block'],['custom','Toggle received bits at step 3']]);
    if (kind === 'checksum') return text('original','Sender’s bytes','84, 121, 77')+
      select('scenario','Transmission case',[['unchanged','No changed bytes'],['single','Change one byte',true],['cancelling','Equal and opposite changes'],['custom','Enter receiver’s bytes']])+
      text('received','Receiver’s bytes for custom case','84, 120, 77');
    return '';
  }
  function lab(root, kind, variant) {
    root.className = 's6-lab';
    root.dataset.s6Lab = kind;
    root.dataset.s6Variant = variant || '';
    const inputs = controls(kind);
    root.innerHTML = '<div class="s6-lab-live">'+(inputs ? '<div class="s6-lab-controls">'+inputs+'</div>' : '')+
      '<p class="s6-lab-error" role="alert" hidden></p>'+navigation+
      '<div class="s6-lab-stage" data-s6-stage'+(kind==='parity'?' role="tabpanel" id="activity-parity-grid"':'')+'></div><p data-s6-result role="status" aria-live="polite"></p></div>'+
      (kind==='encryption'?xorRecap:'');
    window.S6LabControls.init(root);
  }
  function keyActivity(root,kind) {
    root.className = 's6-key-flow';
    root.dataset.s6KeyFlow = kind;
    let sample = section6KeyModels.initial(kind);
    const steps = [];
    for (;;) {
      const view = section6KeyModels.view(sample);
      steps.push('<li><b>'+view.title+'</b> · '+view.explanation+'</li>');
      if (view.done) break;
      sample = section6KeyModels.act(sample,view.choices[0].id);
    }
    const signingRecord = kind === 'signature' ? '<table class="s6-key-register" data-signing-key-holders><caption>One signed mark sheet · signing pair T1</caption><thead><tr><th>Key or action</th><th>Teacher’s device</th><th>Office device</th></tr></thead><tbody><tr><th>Private key T1.priv</th><td>Kept here</td><td>No copy</td></tr><tr><th>Public key T1.pub</th><td>Public part of T1</td><td>Trusted copy of T1.pub</td></tr><tr><th>Mark 46</th><td>Signs its digest with T1.priv.</td><td>Checks the signature using T1.pub and a fresh digest of the received sheet.</td></tr></tbody></table>' : '';
    const reply = kind === 'encryption' ? '<section data-confidential-reply><p>The office now needs to reply to the teacher. For a confidential reply, use a separate encryption pair: whose public key should the office choose?</p><details><summary>Check the key choice</summary><p>The office encrypts the reply with the teacher’s trusted public encryption key. The teacher decrypts it using the corresponding private encryption key.</p></details></section>' : '';
    root.innerHTML = '<div data-s6-key-navigation class="s6-lab-actions"><button type="button" data-s6-key-back>← Back</button><button type="button" data-s6-key-reset>Reset</button></div>'+
      '<div data-s6-key-stage></div>'+reply+'<details class="s6-key-explanation-full activity-recap" data-s6-key-fallback><summary>Worked sequence</summary><ol>'+steps.join('')+'</ol>'+signingRecord+'</details>';
    section6KeyFlows.init(root);
  }

  function stepControl(root,count,paint) {
    let step = 0;
    const previous=root.querySelector('[data-s6-action="previous"]');
    const next=root.querySelector('[data-s6-action="next"]');
    function show(n) {
      step=Math.max(0,Math.min(n,count-1));
      root.querySelector('[data-s6-progress]').textContent='Step '+(step+1)+' / '+count;
      previous.disabled=step===0;
      next.disabled=step===count-1;
      paint(step);
    }
    previous.onclick=()=>show(step-1);
    next.onclick=()=>show(step+1);
    root.querySelector('[data-s6-action="reset"]').onclick=()=>{ for(const field of root.querySelectorAll('select')) field.selectedIndex=0; show(0); };
    root.onchange=()=>show(0);
    show(0);
  }
  function rights(root) {
    const accounts=['Reviewer','Teacher','Visitor'], actions=['Delete','Read','Modify'];
    const rules={Teacher:{Read:true,Modify:true,Delete:false},Reviewer:{Read:true,Modify:false,Delete:false},Visitor:{Read:false,Modify:false,Delete:false}};
    root.className='s6-lab';
    root.innerHTML='<div class="s6-lab-controls">'+select('account','Signed-in account',accounts.map(a=>[a,a]))+
      select('operation','Requested operation',actions.map(a=>[a,a]))+'</div><p>Each trial starts with mark 46. Choose a signed-in account and predict the outcome.</p>'+navigation+'<div data-rights-stage aria-live="polite"></div>'+
      '<details class="activity-recap"><summary>Follow consecutive requests on the same file</summary><table class="s6-reading"><thead><tr><th>Request</th><th>Permission</th><th>Mark after request</th></tr></thead><tbody><tr><th>Teacher reads</th><td>Allow</td><td>46</td></tr><tr><th>Teacher checks the source and changes the mark</th><td>Allow</td><td>48</td></tr><tr><th>Reviewer attempts deletion</th><td>Deny</td><td>File remains, containing 48</td></tr></tbody></table></details>';
    stepControl(root,4,i=>{
      const account=root.querySelector('[data-s6-field="account"]').value, op=root.querySelector('[data-s6-field="operation"]').value, allow=rules[account][op];
      const result = !allow?'Denied · mark stays 46':op==='Modify'?'Allowed · mark changes from 46 to 48':'Allowed · mark 46 returned';
      root.querySelector('[data-rights-stage]').innerHTML='<table class="s6-reading"><caption>Rights on Marks.csv</caption><thead><tr><th>Account</th><th>Read</th><th>Modify</th><th>Delete</th></tr></thead><tbody>'+
        ['Teacher','Reviewer','Visitor'].map(a=>'<tr><th>'+a+'</th>'+['Read','Modify','Delete'].map(k=>'<td'+(i>=2&&a===account&&k===op?' class="s6-reading-selected"':'')+'>'+(rules[a][k]?'Allow':'Deny')+'</td>').join('')+'</tr>').join('')+
        '</tbody></table><table class="s6-reading"><caption>Request audit</caption><tbody><tr><th>Identity</th><td>'+account+' authenticated</td></tr><tr><th>Request</th><td>'+(i>=1?op+' Marks.csv':'Pending')+'</td></tr><tr><th>Permission check</th><td>'+(i>=2?(allow?'Allow':'Deny'):'Pending')+'</td></tr><tr><th>File outcome</th><td>'+(i>=3?result:'Pending')+'</td></tr></tbody></table>';
    });
  }
  function signatureMap(root) {
    const sections = [
      ['Complete signing and verification diagram','0 0 1200 1210','Follow the readable message and its separate signature from teacher to office.'],
      ['Teacher signs the digest','0 0 1200 302','Hash M and use the teacher’s private key to sign the resulting digest.'],
      ['The network carries two items','0 292 1200 225','Send M and the signature S. The private signing key stays with the teacher.'],
      ['Office obtains D1 and D2','75 505 1110 446','Hash the received message to obtain D1. Use the verified teacher public key on S to obtain D2.'],
      ['Compare the digests','55 927 1000 280','Equal digests support unchanged signed content. A mismatch or an unusable signature fails verification.'],
    ];
    root.className='s6-lab activity-map';
    root.innerHTML=navigation+'<div class="map-toolbar"><h3 data-map-label></h3><button type="button" data-map-scale aria-pressed="false">Enlarge labels</button></div><div class="map-window" tabindex="0" aria-label="Diagram detail"><svg role="img"><image href="media/signature-complete.svg" width="1200" height="1210"/></svg></div><p data-map-caption></p><a href="media/signature-complete.svg" target="_blank" rel="noopener">Open the complete diagram at full resolution</a>';
    const scale=root.querySelector('[data-map-scale]');
    function magnify(on) {
      root.classList.toggle('map-magnified',on);
      scale.setAttribute('aria-pressed',String(on));
      scale.textContent=on ? 'Fit diagram' : 'Enlarge labels';
      root.querySelector('.map-window').scrollTo(0,0);
    }
    scale.onclick=()=>magnify(scale.getAttribute('aria-pressed')!=='true');
    stepControl(root,sections.length,i=>{
      const [label,region,caption]=sections[i]; const svg=root.querySelector('svg');
      root.querySelector('[data-map-label]').textContent=label;
      root.querySelector('[data-map-caption]').textContent=caption;
      svg.setAttribute('viewBox',region); svg.setAttribute('aria-label',label+'. '+caption);
      root.dataset.mapStep=String(i); magnify(false);
    });
  }
  function owner(id) { return Object.hasOwn(activities,id) ? activities[id][0] : null; }
  function open(id) {
    if (!owner(id)) return false;
    const [,title,kind,variant]=activities[id];
    panel.querySelector('#activity-title').textContent=title;
    panel.dataset.activity=id;
    if (!instances.has(id)) {
      const root=document.createElement('section');
      if (kind==='key') keyActivity(root,variant);
      else if (kind==='map') signatureMap(root);
      else if (kind==='rights') rights(root);
      else lab(root,kind,variant);
      instances.set(id,root);
    }
    contents.replaceChildren(instances.get(id));
    if (!panel.open) panel.showModal();
    panel.scrollTop=0;
    return true;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-s6-activity]');
    if(button)open(button.dataset.s6Activity);
  });
  panel.querySelector('[data-activity-close]').onclick=()=>panel.close();
  panel.addEventListener('keydown',event=>{
    if(event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
       event.target.closest('input,select,textarea,[role="tab"],[contenteditable="true"]'))return;
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    const backward=event.key==='ArrowLeft';
    const button=contents.querySelector(backward?'[data-s6-action="previous"], [data-s6-key-back]':'[data-s6-action="next"]');
    event.preventDefault();
    if(button&&!button.disabled)button.click();
  });
  window.S6Activities={open,owner};
})();
