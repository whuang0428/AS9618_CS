/* Device cutaways for the classroom deck. Each frame is a snapshot. */
(() => {
  'use strict';

  const text = (x, y, words, style = '') =>
    '<text x="' + x + '" y="' + y + '" class="dc-text ' + style + '">' + words + '</text>';
  const box = (x, y, w, h, r, cls) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" class="' + cls + '"/>';
  const circle = (x, y, r, cls) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + cls + '"/>';
  const path = (d, cls) => '<path d="' + d + '" class="' + cls + '"/>';
  const at = (x, y, shape, part='') => '<g' + (part?' data-dc-part="'+part+'"':'') + ' transform="translate(' + x + ' ' + y + ')">' + shape + '</g>';

  function wire(points, active) {
    const [x, y] = points.at(-1);
    const [px, py] = points.at(-2);
    const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;
    const line = 'M' + points.map(point => point.join(' ')).join(' L');
    return '<g class="dc-route' + (active ? ' is-active' : '') + '">' +
      '<path d="' + line + '"/><path class="dc-tip" d="M0 0 L-9 -5 L-9 5 Z" transform="translate(' +
      x + ' ' + y + ') rotate(' + angle + ')"/></g>';
  }

  function picture(w, h, diagram, description, size) {
    return '<svg class="dc-sheet dc-' + size + '" viewBox="0 0 ' + w + ' ' + h +
      '" role="img" aria-label="' + description + '">' + diagram + '</svg>';
  }

  function scene(draw, description, state) {
    const desktop = draw(false);
    const phone = draw(true);
    return '<figure class="dc-scene" data-dc-state="' + state + '">' +
      picture(desktop.w, desktop.h, desktop.art, description, 'wide') +
      picture(phone.w, phone.h, phone.art, description, 'narrow') + '</figure>';
  }

  function chip(name, value, powered, active) {
    let pins = '';
    for (let y = -14; y <= 14; y += 14) pins += path('M-47 ' + y + 'h9 M38 ' + y + 'h9', 'dc-pins');
    return pins + box(-39, -22, 78, 44, 4, 'dc-chip' + (active ? ' is-active' : '')) +
      text(0, -4, name, 'dc-chip-label') + text(0, 15, value, powered ? 'dc-chip-value' : 'dc-chip-off');
  }

  function keypad(key) {
    const keys = ['1','2','+1','Save'];
    const body = box(-46, -26, 92, 52, 8, 'dc-body');
    const pressed = key === '12' ? ['1','2'] : [key];
    return body + keys.map((item, i) =>
      box(i%2*38-36, Math.floor(i/2)*21-21, 34, 19, 3, pressed.includes(item) ? 'dc-key is-active' : 'dc-key') +
      text(i%2*38-19, Math.floor(i/2)*21-7, item, 'dc-button-label')).join('');
  }

  function screen(value, power) {
    return box(-53,-23,106,44,5,'dc-bezel') + box(-47,-18,94,34,2,power ? 'dc-lcd' : 'dc-lcd-off') +
      (power ? text(0,6,value,'dc-screen-value') : '') + path('M-18 26H18','dc-pins');
  }

  function drive(value) {
    return box(-50,-24,100,48,6,'dc-drive') + circle(-33,-11,3,'dc-screw') + circle(34,12,3,'dc-screw') +
      box(-26,-14,53,28,3,'dc-drive-label') + text(0,6,value,'dc-readout');
  }

  function card(value) {
    return path('M-39 -24H21L39 -7V24H-39Z','dc-card') +
      path('M-28 -21v9 m10 -9v9 m10 -9v9 M3 -21v9','dc-contacts') +
      box(-30,-6,60,25,3,'dc-paper') + text(0,12,value,'dc-readout');
  }

  const birdSteps = [
    { action:'Inspect the recorder', key:'', ram:'Empty', display:'Ready', drive:'—', card:'—', paths:[], note:'A walker counts 12 birds. Which device can supply that number as input? RAM stands for random access memory. It holds working data for the processor.' },
    { action:'Enter 12 on the keypad', key:'12', ram:'12', display:'Ready', drive:'—', card:'—', paths:['input'], note:'The keypad supplies the number. The processor puts 12 in working memory. The display has not yet been refreshed. Predict its next reading.' },
    { action:'Display the working count', key:'', ram:'12', display:'12 birds', drive:'—', card:'—', paths:['show'], note:'The processor sends the current count to the display. Would either copy survive a power cut yet?' },
    { action:'Save the count', key:'Save', ram:'12', display:'12 birds', drive:'12', card:'—', paths:['save'], note:'Save writes a file on internal secondary storage. The RAM value is still 12. If another bird arrives, which copy should change first?' },
    { action:'Add one bird without saving', key:'+1', ram:'13', display:'13 birds', drive:'12', card:'—', paths:['input','show'], note:'The processor updates the working count and the display. Read the saved file before copying it to a card. Will the card receive 12 or 13?' },
    { action:'Copy the saved file', key:'', ram:'13', display:'13 birds', drive:'12', card:'12', paths:['copy'], note:'The card receives the file from the internal drive. The unsaved 13 is still in RAM. Predict the contents after removing the card and switching the recorder off.' },
    { action:'Remove the card and switch off', key:'', ram:'Lost', display:'Off', drive:'12', card:'12', paths:[], off:true, note:'The recorder’s RAM loses the unsaved 13. The drive keeps 12. The separate card can take its copy of 12 to an offline computer.' }
  ];

  function birdDrawing(step, mobile) {
    const layout = mobile ? {
      w:322,h:400, keypad:[64,86],ram:[240,86],display:[64,208],drive:[240,208],
      seated:[240,282],outside:[240,358],body:[8,10,305,305],
      input:[[111,86],[191,86]], show:[[240,110],[240,138],[64,138],[64,182]],
      save:[[280,107],[298,107],[298,208],[292,208]], copy:[[188,208],[162,208],[162,282],[199,282]]
    } : {
      w:852,h:268, keypad:[92,90],ram:[320,90],display:[549,90],drive:[320,202],
      seated:[557,202],outside:[757,202],body:[10,9,631,250],
      input:[[139,90],[271,90]], show:[[369,90],[493,90]],
      save:[[320,114],[320,175]], copy:[[372,202],[515,202]]
    };
    const {keypad:k,ram:r,display:d,drive:f} = layout;
    const c=step.off?layout.outside:layout.seated;
    const [x,y,w,h]=layout.body;
    let art=box(x,y,w,h,21,'dc-recorder-shell')+box(x+4,y+4,w-8,h-8,18,'dc-recorder-rim');
    for(const sx of [x+13,x+w-13]) for(const sy of [y+14,y+h-16]) art+=circle(sx,sy,2.5,'dc-screw');
    art+=text(x+w/2,mobile?32:34,mobile?'Field recorder · internal data paths':'Field recorder · processor controls data transfers','dc-caption');
    if(mobile){
      art+=box(187,301,105,11,5,'dc-slot')+text(86,291,'Removable card slot','dc-name')+
        path('M149 293L160 306H184','dc-pointer');
    }else{
      art+=box(626,171,12,59,5,'dc-slot')+text(695,151,'Card slot','dc-name')+
        path('M674 157L638 173','dc-pointer');
    }
    for (const name of ['input','show','save','copy']) {
      if (!(step.off && name==='copy')) art+=wire(layout[name],step.paths.includes(name));
    }
    if(mobile){
      art+=text(151,76,'enter','dc-wire-label')+text(143,131,'display','dc-wire-label')+
        text(276,170,'save','dc-wire-label')+text(143,266,step.off?'':'copy','dc-wire-label');
    }else{
      art+=text(205,82,'enter / add','dc-wire-label')+text(429,82,'display','dc-wire-label')+
        text(350,152,'save','dc-wire-label')+text(446,192,step.off?'':'copy file','dc-wire-label');
    }
    art+=at(...k,keypad(step.key)+text(0,-32,'Keypad · input','dc-name'))+
      at(...r,chip('RAM',step.ram,!step.off,step.paths.includes('input'))+text(0,-32,'Primary memory','dc-name'))+
      at(...d,screen(step.display,!step.off)+text(0,45,'Display · output','dc-name'))+
      at(...f,drive(step.drive)+text(0,45,'Internal drive','dc-name'))+
      at(...c,card(step.card),'removable-card');
    if(step.off){
      art+=mobile?wire([[240,316],[240,328]],false):wire([[648,202],[709,202]],false);
      art+=text(c[0],c[1]+39,'Card removed','dc-name');
    }else{
      if(!mobile) art+=text(c[0],c[1]+45,'Removable card','dc-name');
    }
    return {w:layout.w,h:layout.h,art};
  }
  const recorder = {
    id:'why-hardware',unit:1,title:'Why a computer needs input, output, memory and storage',
    frames:birdSteps.map(step => ({
      html:'<h2>' + step.action + '</h2>' + scene(m=>birdDrawing(step,m),
        'Keypad to RAM to display. RAM can be saved to the drive and the saved file copied to the card. RAM: ' +
        step.ram + '. Display: ' + step.display + '. Drive: ' + step.drive + '. Card: ' + step.card + '.',step.action),
      note:step.note
    }))
  };

  function switchFace(pressed) {
    const top = pressed ? -9 : -16;
    return box(-39,1,78,14,4,'dc-bezel') + box(-29,top,58,15-top,6,'dc-button') +
      path('M-20 '+(top+5)+'h40','dc-button-glint');
  }
  function lamp(on) {
    return (on ? path('M0 -34v-8 M-27 -23l-7 -6 M27 -23l7 -6 M-34 -1h-8 M34 -1h8','dc-rays') : '') +
      path('M-21 -4a21 21 0 1 1 42 0q0 10 -11 19v4h-20v-4Q-21 7 -21 -4Z',on?'dc-lamp-on':'dc-lamp-off') +
      path('M-10 20H10 M-8 25H8','dc-pins');
  }
  const timerSteps = [
    {heading:'Inspect the appliance',pressed:false,read:'Waiting',level:'0',on:false,active:'',note:'The handwashing timer has one job. After a button press, keep the lamp on (output 1) for 20 seconds, then turn it off (0). Which device sends the start signal?'},
    {heading:'Press the start button',pressed:true,read:'Read key',level:'0',on:false,active:'input',note:'Pressing the button changes the input from 0 to 1. The controller reads it. Predict the input and output once you release the button and the countdown begins.'},
    {heading:'Load the countdown',pressed:false,read:'20 s',level:'1',on:true,active:'output',note:'The button is released. The program has loaded 20 seconds into the counter and set the output to 1, so the lamp stays on.'},
    {heading:'Ten seconds later',pressed:false,read:'10 s',level:'1',on:true,active:'output',note:'The controller reduces the remaining time while the lamp stays on. What output should the program write when the count reaches zero?'},
    {heading:'Reach zero',pressed:false,read:'0 s',level:'0',on:false,active:'output',note:'At zero the program sets the output to 0. The lamp goes dark. The controller performs this dedicated task inside the appliance.'}
  ];
  function timerDrawing(step,mobile) {
    const w=mobile?304:830,h=mobile?330:242;
    const button=mobile?[60,82]:[128,122], controller=mobile?[223,82]:[415,122], light=mobile?[224,220]:[710,122];
    let art=box(5,4,w-10,h-9,20,'dc-enclosure') + text(w/2,29,'Handwashing timer · inside the case','dc-caption');
    const input=mobile?[[102,82],[171,82]]:[[172,122],[362,122]];
    const output=mobile?[[223,106],[223,181]]:[[465,122],[670,122]];
    art+=wire(input,step.active==='input') + wire(output,step.active==='output');
    art+=at(...button,switchFace(step.pressed)+text(0,40,'Start button','dc-name')+text(0,62,step.pressed?'Pressed':'Released','dc-status'));
    art+=at(...controller,chip('Controller',step.read,true,!!step.active)+text(0,-32,'Microcontroller','dc-name'));
    art+=at(...light,lamp(step.on)+text(0,48,'Indicator lamp','dc-name')+text(0,69,step.on?'ON':'OFF','dc-status'));
    art+=text(mobile?138:265,mobile?69:107,'IN '+(step.pressed?'1':'0'),'dc-wire-label')+
      text(mobile?254:563,mobile?153:107,'OUT '+step.level,'dc-wire-label');
    return {w,h,art};
  }
  const timer={
    id:'embedded-system',unit:1,title:'Embedded systems inside a device',
    frames:timerSteps.map(step=>({
      html:'<h2>'+step.heading+'</h2>'+scene(m=>timerDrawing(step,m),
        'Button '+(step.pressed?'pressed':'released')+'. Controller: '+step.read+'. Output '+step.level+'. Indicator '+(step.on?'lit.':'dark.'),step.heading),
      note:step.note
    }))
  };

  function thumbnail(file, x, y) {
    const shape = file==='A' ?
      circle(9,-6,4,'dc-sun') + path('M-14 6L-5 -3L0 2L7 -6L16 6V10H-14Z','dc-hills') :
      path('M-12 4H13L8 9H-7Z M0 -10V3H-10Z','dc-boat');
    return at(x,y,box(-16,-12,32,24,2,'dc-photo') + shape);
  }

  function sensor(active) {
    let cells='';
    for(let row=0;row<3;row++) for(let col=0;col<5;col++) {
      cells+=box(-22+col*9,-12+row*9,7,7,1,(row+col)%2?'dc-sensor-light':'dc-sensor-dark');
    }
    return box(-36,-23,72,46,6,active?'dc-chip is-active':'dc-chip')+cells;
  }

  function gallery(index,off,hasSaved) {
    const reviewing=index===5;
    let contents='';
    if(reviewing){
      contents=thumbnail('A',hasSaved?-21:0,0);
      if(hasSaved) contents+=thumbnail('B',21,0);
    }else if(!off){
      contents=text(0,5,index===3?'Saved':'Ready','dc-readout');
    }
    return box(-56,-28,112,56,6,'dc-bezel')+box(-51,-23,102,46,3,off?'dc-lcd-off':'dc-lcd')+
      contents+text(0,49,reviewing?'Gallery · '+(hasSaved?'A + B':'A'):'Display','dc-name');
  }

  function cameraDrawing(index,save,mobile) {
    const off=index===0 || index===4 || (index===3 && !save);
    const hasWorking=index===2 || (index===3 && save);
    const hasSaved=index>=3 && save;
    const boot=index===1 || index===5, capture=index===2, saving=index===3 && save;
    const w=mobile?324:850,h=mobile?409:275;
    const rom=mobile?[76,110]:[100,105], cpu=mobile?[242,110]:[334,105];
    const sensorAt=mobile?[76,215]:[100,208],ram=mobile?[242,215]:[334,208];
    const sd=mobile?[242,327]:[563,208],lcd=mobile?[79,327]:[704,105];
    const casePath=mobile?
      'M20 40H78L90 20H143L154 40H304Q317 40 317 55V390Q317 402 304 402H20Q6 402 6 388V55Q6 40 20 40Z':
      'M31 32H197L209 12H272L285 32H821Q838 32 838 50V245Q838 265 820 265H31Q13 265 13 246V51Q13 32 31 32Z';
    let art=path(casePath,'dc-camera-shell')+box(mobile?34:65,mobile?29:20,35,9,3,'dc-shutter')+
      text(w/2,mobile?66:57,'Camera cutaway · power '+(off?'OFF':'ON'),'dc-caption');
    art+=mobile?path('M310 96v208','dc-grip'):path('M826 77v132','dc-grip');
    const startup=mobile?[[124,110],[193,110]]:[[148,105],[285,105]];
    const data=mobile?[[114,215],[192,215]]:[[138,208],[284,208]];
    const file=mobile?[[282,231],[300,231],[300,327],[289,327]]:[[383,208],[515,208]];
    const open=mobile?[[195,327],[137,327]]:[[610,208],[790,208],[790,105],[763,105]];
    art+=wire(startup,boot)+wire(data,capture)+wire(file,saving)+wire(open,index===5);
    art+=text(mobile?157:214,mobile?101:95,'boot','dc-wire-label')+
      text(mobile?151:207,mobile?205:198,'capture','dc-wire-label')+
      text(mobile?282:444,mobile?279:197,'save','dc-wire-label')+
      text(mobile?168:762,mobile?317:191,'open','dc-wire-label');
    art+=at(...rom,chip('ROM','START',true,boot)+text(0,43,'Boot firmware','dc-name'))+
      at(...cpu,chip('CPU',off?'Off':boot?'Boot':saving?'Write':'Run',!off,!!boot)+text(0,43,'Processor','dc-name'))+
      at(...sensorAt,sensor(capture)+text(0,43,'Image sensor','dc-name'))+
      at(...ram,chip('RAM',hasWorking?'':'Empty',!off,capture)+(hasWorking?thumbnail('B',0,9):'')+
        text(0,43,hasWorking?'Photo B':'Working area','dc-name'));
    const sdShape=path('M-45 -26H27L44 -9V25H-45Z','dc-card')+
      path('M-34 -22v8m9 -8v8m9 -8v8m9 -8v8','dc-contacts')+box(-39,-8,76,30,2,'dc-paper')+
      thumbnail('A',hasSaved?-18:0,7)+(hasSaved?thumbnail('B',18,7):'');
    art+=at(...sd,sdShape+text(0,47,'Card · '+(hasSaved?'A + B':'A'),'dc-name'))+
      at(...lcd,gallery(index,off,hasSaved),'display');
    return {w,h,art};
  }

  const cameraSteps=[
    ['Before power-on','Read the contents at rest. ROM (read only memory) holds firmware, the instructions that start the camera. Photo A, the hills, was previously saved on the removable card.'],
    ['Power on and run the firmware','Follow the startup instructions from ROM to the processor. They remain stored after the processor reads them.'],
    ['Take photo B','The image sensor captures the boat. Its data reaches RAM (random access memory), where the processor can work on it. Predict what each memory will contain after your next action.'],
    ['Follow the chosen action',''],
    ['Inspect the camera with its battery out',''],
    ['Restart the camera','']
  ];
  function showCamera(root,index) {
    const lab=root.querySelector('[data-dc-camera]');
    const save=lab.dataset.choice==='save';
    const hasSaved=index>=3 && save;
    let [heading,note]=cameraSteps[index];
    if(index===3){
      heading=save?'Save photo B to the card':'Cut power before saving';
      note=save?'The file transfer copies B from RAM to the card. A is still on the card. Predict what will remain after removing the battery.':'Cutting power clears the working copy of B before a file is written. Trace the save route. No data travelled along it.';
    } else if(index===4){
      note='With no power, working RAM is empty. ROM still holds the startup instructions. Read the thumbnails on the card to decide which photos can be opened after restarting.';
    } else if(index===5){
      note=save?'The retained firmware starts the camera again. Trace the card-to-display path. The gallery shows both the hills (A) and the boat (B).':'The firmware starts the camera again. Trace the card-to-display path. The gallery shows only the hills (A). Go back and try Save at the decision step.';
    }
    lab.dataset.step=String(index);
    lab.querySelector('span').textContent='Next step: '+(save?'save photo B':'cut power')+'. Or choose:';
    root.querySelector('.frame').innerHTML='<h2>'+heading+'</h2>'+scene(m=>cameraDrawing(index,save,m),
      heading+'. Card contains '+(hasSaved?'photos A and B.':'photo A.')+' ROM retains the startup instructions.',String(index))+
      '<p class="frame-note">'+note+'</p>';
    lab.hidden=index!==2;
  }
  const camera={
    id:'ram-rom',unit:3,title:'RAM and ROM when a system starts',
    // Keep the choices outside the live frame so redrawing a diagram never steals button focus.
    visual:'<div class="dc-choice" data-dc-camera data-choice="cut" hidden><span>Next action</span>' +
      '<button type="button" data-dc-choice="save">Save photo B</button><button type="button" data-dc-choice="cut">Cut power</button></div>',
    frames:cameraSteps.map(()=>({html:''})),
    mount(root,experiment={}) {
      const lab=root.querySelector('[data-dc-camera]');
      lab.dataset.choice=experiment.choice || 'cut';
      const decide=e=>{
        const button=e.target.closest('[data-dc-choice]');
        if(!button || lab.dataset.step!=='2') return;
        experiment.choice=button.dataset.dcChoice;
        lab.dataset.choice=experiment.choice;
        const advance=root.querySelector('[data-action="advance"]');
        advance.click();
        advance.focus({preventScroll:true});
      };
      lab.addEventListener('click',decide);
      return ()=>lab.removeEventListener('click',decide);
    },
    onFrame:showCamera
  };
  window.DeviceScenes={recorder,timer,camera};
})();
