(() => {
  'use strict';
  const slides = [];
  const ink = '#254c42', green = '#19634f', pale = '#eaf1df', dark = '#45565a', gold = '#bd792a', grey = '#d2dad1';
  const rect = (x,y,w,h,fill,stroke=ink,rx=4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const circle = (x,y,r,fill,stroke=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const path = (d,stroke=ink,width=2,fill='none',extra='') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const txt = (x,y,value,cls='',align='middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${align}">${value}</text>`;
  const dot = (x,y,n) => circle(x,y,11,green,'white') + txt(x,y+4,n,'hw-white');
  const svg = (body,alt,box='0 0 390 216',role='img') => `<svg class="hw-schematic" viewBox="${box}" role="${role}" aria-label="${alt}">${body}</svg>`;
  const fig = (body,caption) => `<figure class="hw-picture">${body}<figcaption class="hw-caption">${caption}</figcaption></figure>`;
  const copy = (heading,body,prompt) => `<div class="hw-copy"><h2>${heading}</h2><p>${body}</p>${prompt ? '<p class="hw-predict">'+prompt+'</p>' : ''}</div>`;
  const layout = (a,b) => '<div class="hw-layout">'+a+b+'</div>';
  function photo(name,w,h,marks,alt,caption) {
    const markers = marks.map(([x,y,lx,ly,n]) => path(`M${x} ${y}L${lx} ${ly}`,'white',4) + path(`M${x} ${y}L${lx} ${ly}`,ink,2) + circle(x,y,2.8,'white',green) + dot(lx,ly,n)).join('');
    return fig(svg(`<image href="photos/${name}.webp" width="${w}" height="${h}" preserveAspectRatio="none"/>`+markers,alt,`0 0 ${w} ${h}`),caption);
  }
  const legend = items => '<div class="hw-legend">'+items.map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')+'</div>';
  function table(headers,rows,stackOnPhone=true) {
    return '<table class="hw-summary'+(stackOnPhone && (headers.length>=4 || headers[0]==='Requirement') ? ' hw-stack' : '')+'"><thead><tr>'+headers.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((t,i)=>i ? '<td data-heading="'+headers[i]+'">'+t+'</td>' : '<th scope="row">'+t+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  const model = (label,text) => '<div class="hw-model-answer"><strong>'+label+'</strong> '+text+'</div>';
  const add = (id,title,visual,unit=2) => slides.push({id,unit,title,visual});
  const compare = (id,title,...views) => slides.push({id,unit:2,title,frames:views.map(html=>({html}))});
  const task = (id,unit,title,marks,prompt,points,sample) => slides.push({id,unit,title,task:{marks,prompt,points,sample}});
  // The deck controls the frame. A local setting can be changed while keeping the same step visible.
  function demo(id,unit,title,options,frames,render) {
    let variant=0;
    const frameHtml = index => {
      const tabs=options ? '<div class="hw-controls" role="group" aria-label="'+options.label+'"><span>'+options.label+'</span>'+options.values.map((v,i)=>`<button type="button" data-hw-choice="${i}" aria-pressed="${i===variant}">${v}</button>`).join('')+'</div>' : '';
      return '<div data-hw-frame="'+index+'">'+tabs+render(index,variant)+'</div>';
    };
    const slide = {id,unit,title,frames:Array.from({length:frames},(_,i)=>({get html(){return frameHtml(i);}})),
      mount(root,experiment={}) {
        variant=experiment.variant??0;
        function update(event) {
          const choice=event.target.closest('[data-hw-choice]');
          if(!choice) return;
          variant=Number(choice.dataset.hwChoice);
          if(options.recallChoice) experiment.variant=variant;
          const frame=root.querySelector('.frame');
          const current=Number(frame.querySelector('[data-hw-frame]').dataset.hwFrame);
          frame.innerHTML=frameHtml(current);
          frame.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
        }
        root.addEventListener('click',update);
        return ()=>{root.removeEventListener('click',update); variant=0;};
      }
    };
    slides.push(slide);
  }

  // The DAC replays the words produced by this example, in the same time order.
  const audioReadings=[0.6,2.7,1.6,0.3];
  const audioLevels=audioReadings.map(Math.round);
  const audioWords=audioLevels.map(n=>n.toString(2).padStart(2,'0'));
  const audioTip='<defs><marker id="audio-tip" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">'+
    '<path d="M0 0L8 4L0 8Z" fill="'+green+'"/></marker></defs>';
  const signalArrow=(d,signal)=>path(d,green,2.4,'none','data-signal="'+signal+'" marker-end="url(#audio-tip)"');
  const audioBox=(id,x,y,w,h,fill=pale)=>'<g data-audio="'+id+'">'+rect(x,y,w,h,fill)+'</g>';

  function recordingTrace(show) {
    const y=value=>265-22*value;
    const x=i=>44+42*i;
    let d=audioBox('analogue',4,165,195,132,'#f3f8f4')+txt(101,184,'Analogue voltage','hw-strong');
    for(let level=0;level<4;level++){
      d+=path(`M29 ${y(level)}H190`,'#b2c6bd',1)+txt(17,y(level)+5,level);
    }
    d+=path('M29 192V275H190 M184 271L190 275L184 279',ink,1.6)+txt(105,292,'Time');
    // Each segment ends on the actual reading, before rounding to the nearest level.
    let curve='M29 261';
    audioReadings.forEach((reading,i)=>{
      const h=y(reading);
      curve+=i===0?`Q36 259 ${x(i)} ${h}`:`C${x(i)-25} ${y(audioReadings[i-1])} ${x(i)-17} ${h} ${x(i)} ${h}`;
      if(show) d+=path(`M${x(i)} 192V275`,'#789584',1.3,'none','stroke-dasharray="3 3"');
    });
    d+=path(curve+'Q181 259 190 248',green,2.5);
    if(show) audioReadings.forEach((reading,i)=>{
      const level=y(audioLevels[i]);
      d+=circle(x(i),y(reading),3.3,'white',green)+
        path(`M${x(i)-6} ${level}h12`,'#a24514',4,'none','data-level="'+audioLevels[i]+'"');
    });
    d+=audioBox('adc',219,207,57,54)+txt(247,228,'2-bit')+txt(247,249,'ADC','hw-strong');
    d+=audioBox('words',296,190,96,105,'#edf3fa')+txt(320,181,'Level')+txt(368,181,'Bits');
    d+=signalArrow('M199 234H219','analogue adc')+signalArrow('M276 234H296','adc words');
    const column=(values,x)=>values.map((v,i)=>txt(x,211+25*i,show?v:'?','hw-strong')).join('');
    return d+column(audioLevels,320)+column(audioWords,368);
  }
  function microphone(stage) {
    const dx=stage>0?6:0;
    let d = audioTip+txt(63,25,'Sound wave')+txt(169,25,'Moving coil')+txt(311,25,'Fixed magnet');
    d+=path('M78 60Q110 98 78 136 M60 66Q88 98 60 130 M43 75Q66 98 43 121',gold,3);
    d+=rect(202,51,86,24,dark,ink)+rect(202,123,86,24,dark,ink)+rect(270,60,18,80,dark,ink);
    d+=path(`M144 55L${153+dx} 98L144 140 M${153+dx} 98H${229+dx}`,green,4);
    d+='<g data-audio="coil">';
    for(let n=0;n<6;n++) d+=rect(201+dx+n*4,77,3.5,43,'#ddaa64',gold,1);
    d+='</g>';
    d+=path('M144 140L108 151')+txt(64,156,'Diaphragm')+path(`M170 31L192 82H${201+dx}`)+path('M312 31L276 51');
    if(stage>0) d+=path('M110 99H133 M126 93L133 99L126 105',green,3);
    if(stage>=2) d+=signalArrow(`M${201+dx} 111H173V165`,'coil analogue')+recordingTrace(stage===3);
    return svg(d,'Moving-coil microphone. A diaphragm carries a coil between the poles of a fixed magnet.'+
      (stage===3?' Four equally spaced readings '+audioReadings.join(', ')+' round to '+audioLevels.join(', ')+'. The ADC outputs '+audioWords.join(', ')+'.':
        stage===2?' The analogue voltage varies over time. Predict the ADC output.':''),stage>=2?'0 0 396 302':'0 0 396 168');
  }
  demo('microphone',2,'Microphone and analogue-to-digital conversion',null,4,i=>{
    const s=[
      ['A sound arrives','Sound is a changing air pressure. Trace the sound wave towards the thin flexible diaphragm.','Which part can the air push?'],
      ['Sound moves a coil','The diaphragm vibrates. A coil attached to it moves through the field of the fixed magnet.','Point to the moving part and the fixed part.'],
      ['Movement produces a signal','Motion of the coil in the magnetic field induces a changing voltage. The curve shows this analogue signal over time.','This converter encodes four levels. Which level is nearest to 0.6?'],
      ['Sampling and quantisation','The analogue-to-digital converter (ADC) samples at equal intervals. On this 0–3 scale the readings are '+audioReadings.join(', ')+'. It rounds each to the nearest level and outputs its binary code.',
        'Read left to right on the graph and down the table. Why does 0.6 give 01? What does 2.7 give?']
    ][i];
    return layout('<div class="hw-microphone">'+fig(microphone(i),i===3?'Circle = input · Orange bar = stored level':'Moving-coil microphone · schematic')+'</div>',copy(...s));
  });

  function playbackTrace() {
    let d=audioTip+audioBox('words',4,24,48,92,'#edf3fa')+txt(28,16,'Bits');
    audioWords.forEach((word,i)=>{d+=txt(28,43+22*i,word,'hw-strong');});
    d+=audioBox('dac',75,43,58,54)+txt(104,64,'2-bit')+txt(104,85,'DAC','hw-strong');
    d+=audioBox('analogue',155,24,112,92,'#f3f8f4')+txt(211,16,'Voltage')+txt(211,110,'Time →');
    d+=txt(165,40,'3')+txt(165,91,'0');
    // A simple hold DAC keeps each output level until the next word arrives.
    let trace='';
    audioLevels.forEach((level,i)=>{trace+=(i?'V':'M176 ')+(86-17*level)+'h21';});
    d+=path(trace,green,3,'none','data-dac-hold="true"');
    d+='<g data-audio="amp">'+path('M289 43L333 70L289 97Z',ink,2,pale)+'</g>'+txt(307,116,'Amp');
    d+='<g data-audio="speaker">'+path('M354 61H364L379 47V93L364 79H354Z',ink,2,grey)+'</g>'+
      path('M385 58Q394 70 385 82',gold,2.5)+txt(364,116,'Speaker');
    return svg(d+signalArrow('M52 70H75','words dac')+signalArrow('M133 70H155','dac analogue')+
      signalArrow('M267 70H289','analogue amp')+signalArrow('M333 70H354','amp speaker'),
      'DAC converts '+audioWords.join(', ')+' into held voltage levels '+audioLevels.join(', ')+'. The amplifier drives the speaker.','0 0 396 123');
  }
  const speakerPicture=photo('speaker-cutaway',390,260,[[175,133,82,139,1],[242,127,224,66,2],[280,72,326,42,3]],'A speaker cutaway with numbered cone, voice coil and fixed magnet.','Moving-coil speaker · illustrative cutaway');
  demo('speakers',2,'Speakers and digital-to-analogue conversion',null,3,i=>{
    const s=[
      ['Playing the four samples','The digital-to-analogue converter (DAC) turns each code into a voltage. Here it holds that level until the next code arrives. An amplifier drives the coil.','Locate 1 cone, 2 voice coil and 3 fixed magnet.'],
      ['Current moves the coil','Current in the coil creates a magnetic field that interacts with the fixed magnet’s field. Reversing the current reverses the force on the coil.','The coil first pushes the cone forwards. Which way will it push when the current reverses?'],
      ['The cone moves the air','The coil moves backwards and forwards with the changing force. The attached cone moves too, making pressure waves in the surrounding air.','If the cone detaches, which link from electrical signal to sound is broken?']
    ][i];
    return layout(speakerPicture,i===0?'<div class="hw-playback">'+playbackTrace()+copy(...s)+'</div>':copy(...s));
  });
  function speakerPulseDiagram(step,reverse) {
    const dx=step===2?(reverse?16:-16):0;
    const wireSymbol=(x,y,outward)=>{
      const rim=circle(x,y,8,'#fff7e7',gold);
      if(step===0) return rim;
      return rim+(outward?circle(x,y,2.5,ink):path(`M${x-3} ${y-3}l6 6 M${x-3} ${y+3}l6 -6`,ink,2));
    };
    const cone=x=>`M${77+x} 44L${169+x} 85H${246+x} M${77+x} 182L${169+x} 145H${246+x} M${169+x} 85V145`;
    let d=txt(69,22,'Front ←')+txt(279,22,'Fixed magnetic poles');
    d+=rect(208,38,133,21,'#e4ece4')+txt(282,53,'S');
    d+=rect(208,103,133,24,'#e4ece4')+txt(282,120,'N');
    d+=rect(208,171,133,21,'#e4ece4')+txt(282,186,'S');
    // Radial field points from the central north pole to the outer south poles.
    d+=path('M303 98V64 M298 70L303 64L308 70 M303 132V166 M298 160L303 166L308 160',green,2.5);
    d+=txt(353,85,'field','hw-small')+txt(353,153,'field','hw-small');
    d+=path(cone(0),'#99a79f',2,'none','stroke-dasharray="3 4"');
    d+=path(cone(dx),ink,3.5);
    d+=wireSymbol(246+dx,85,!reverse)+wireSymbol(246+dx,145,reverse);
    d+=txt(91,115,'Cone')+txt(199,72,'Coil','hw-small');
    if(step===2){
      d+=reverse?path('M54 134H110 M102 129L110 134L102 139',gold,4):path('M111 134H55 M63 129L55 134L63 139',gold,4);
    }
    const state=step===0?'At rest · no current':step===1?'At rest · predict the first movement':
      reverse?'Reverse pulse · cone moves right':'Forward pulse · cone moves left';
    d+=txt(195,216,state,'hw-strong');
    return svg(d,'Speaker side section, front at left. Fixed field points from N to S. '+state,'0 0 390 228');
  }
  demo('speaker-polarity',2,'Speaker current, force and cone movement',
    {label:'Test pulse',values:['Forward','Reverse']},3,(i,v)=>{
      const s=[
        ['Start at rest','The coil is attached to the cone. In this side section the upper and lower wires are on opposite sides of one coil. The magnet stays fixed.','A forward pulse pushes left. Swapping the two leads at the coil reverses the current for that same pulse. Predict the new force.'],
        ['Read the current direction',v?'The reverse pulse sends current into the page in the upper wire and out of the page in the lower wire.':'The forward pulse sends current out of the page in the upper wire and into the page in the lower wire.','The field arrows still point from N to S. From rest, will the coil first move left or right?'],
        [v?'The force is towards the back':'The force is towards the front',v?'Reversing the current reverses the magnetic force. The coil and attached cone begin moving right, towards the back. The dotted outline marks the rest position.':'With forward current, the field exerts a force to the left. The attached cone begins moving forwards and pushes the air. The dotted outline marks the rest position.','Change the pulse. Which parts move, and which arrows stay fixed? A varying audio current drives repeated cone vibrations.']
      ][i];
      const caption=i===0?'Side section · one short pulse from rest':'Wire cross-sections · ⊙ current out of the page · ⊗ current into the page';
      return layout(fig(speakerPulseDiagram(i,v),caption),copy(...s));
    });
  add('audio-summary','Microphones and speakers compared',
    table(['Stage','Moving-coil microphone','Moving-coil speaker'],[
      ['Starts with','Sound pressure moves the diaphragm.','An amplified electrical signal flows in the coil.'],
      ['Conversion','The coil moves in a magnetic field, inducing a voltage.','The coil’s field interacts with a fixed magnet, moving the cone.'],
      ['Computer link','An ADC samples the analogue signal for storage.','A DAC converts samples to analogue for playback.']])+
    model('Describe the speaker.','A varying current produces a changing magnetic field in the coil. This interacts with the permanent magnet, moving the coil and cone. The vibrating cone produces sound waves.'));
  task('sound-check',2,'A field recorder',3,'A field recorder can play an old file normally. Its moving-coil microphone now has a jammed diaphragm. Explain why a new recording misses a bird call even though the ADC still takes samples.',
    ['The diaphragm cannot vibrate in response to the bird call.','Its coil cannot move through the magnetic field to induce the changing signal.','The ADC samples its input and cannot recover the missing variation.'],
    'The call cannot move the jammed diaphragm and attached coil. Coil motion in the magnet’s field would normally induce a varying voltage. The ADC still samples, but its input lacks the signal for the call.');
  task('speaker-check',2,'A pair of classroom speakers',3,'Two identical speakers face the same way. One has its two leads swapped. Both start at rest. The same amplifier pulse makes the first cone start moving forwards. Predict the second cone’s first movement and explain whether it can still make sound when the audio current varies.',
    ['The swapped leads reverse the current around the second voice coil.','With the fixed magnetic field unchanged, the force reverses, so the second cone starts moving backwards.','A varying current still drives cone vibrations that produce pressure waves in the air.'],
    'The second cone starts moving backwards. Swapping the leads reverses the coil current in the same fixed magnetic field, reversing the force. The cone can still vibrate as the audio current varies, so it still produces sound.');
  function touchScreen(stage,choice) {
    const x=[1,4,3][choice], y=[1,1,2][choice];
    const left=63,top=40,cell=41;
    let d=rect(left-8,top-8,6*cell+16,3*cell+16,'#f5f7f0',ink,8);
    d+=rect(left,top,2*cell,2*cell,'#d2e6d8',green)+rect(left+4*cell,top,2*cell,2*cell,'#f8e1ba',gold);
    for(let c=0;c<6;c++) {
      d+=path(`M${left+c*cell} ${top}v${3*cell}`,grey,1)+txt(left+(c+.5)*cell,top-14,c);
    }
    for(let r=0;r<3;r++) d+=path(`M${left} ${top+r*cell}h${6*cell}`,grey,1)+txt(left-20,top+(r+.5)*cell+4,r);
    d+=txt(left+cell,top+22,'LIGHT')+txt(left+5*cell,top+22,'FAN');
    const tx=left+(x+.5)*cell,ty=top+(y+.5)*cell;
    d+=circle(tx,ty,11,'#fff',gold)+path(`M${tx-5} ${ty}h10 M${tx} ${ty-5}v10`,gold,2);
    if(stage>=1) d+=path(`M${tx} ${top}V${ty}H${left}`,green,2,'none','stroke-dasharray="4 4"');
    d+=txt(195,194,stage===0?'Controller ready':stage===1?`Detected column ${x}, row ${y}`:['Action: switch light','Action: switch fan','Action: none'][choice],'hw-strong');
    return svg(d,'Touch grid with x across the top and y down the left. The cross is the point of contact.');
  }
  function resistiveScreen(stage,choice) {
    const x = [1,4,3][choice], y = [1,1,2][choice];
    const finger = 51 + 55 * x;
    const layer = path('M23 102H' + (finger-45) + 'q22 0 34 18t22 0q12 -18 34 -18H353', green, 5);
    const drawing = rect(23,134,330,15,grey) + path('M23 128H353',ink,5) + layer +
      path('M'+(finger-18)+' 44v55q18 42 36 0V44',gold,2,'#f6deb7') + txt(finger,30,'Pressure') +
      circle(finger,127,5,gold,ink) + txt(188,179,stage ? 'Voltage readings locate ('+x+', '+y+')' : 'Two layers touch at the press','hw-strong') +
      txt(188,205,'Section through the pressed row');
    return svg(drawing, 'Resistive screen. A flexible conducting layer bends to touch the lower layer where pressed.');
  }
  demo('touchscreen',2,'Touchscreen coordinates and selection',{label:'Touch position',values:['Left pad','Right pad','Below both']},3,(i,v)=>{
    const s=[
      ['Capacitance measures the ability to store charge. A finger changes it at nearby grid electrodes. The controller senses where. On the resistive screen, pressure joins two conducting layers.', 'Predict the column and row at the cross.'],
      ['The grid locates the change in capacitance. A resistive controller measures voltages along both axes. Both report the same (x, y).','LIGHT covers columns 0–1. FAN covers 4–5. Both use rows 0–1. Which pad is hit?'],
      ['Software tests whether the coordinates lie inside a control. A touch in empty space runs neither action.', 'Try another position and check both sensors.']
    ][i];
    return layout(fig(touchScreen(i,v),'Capacitive · electrode grid'),fig(resistiveScreen(i,v),'Resistive · side view'))+
      '<p>'+s[0]+' <strong>'+s[1]+'</strong></p>';
  });
  compare('touch-summary','Touchscreens: detection, coordinates and selection',
    table(['Question','Capacitive design','Resistive design'],[
      ['What changes?','A finger changes the local electric field and capacitance. The change in charge affects the sensing current.','Pressure brings two conducting layers into contact, completing a circuit.'],
      ['How is a position found?','The controller locates the change across the grid.','Voltages measured across the layers give the position.'],
      ['What does the app receive?','An (x, y) coordinate pair.','An (x, y) coordinate pair.']])+
    model('Explain a selection.','Pressing a resistive pad brings the layers together. The controller determines the coordinates from voltage measurements. The program compares the coordinates with the pad’s bounds and runs the associated action.'),
    table(['Other designs','How a touch is detected'],[
      ['Infra-red grid','The pointer interrupts horizontal and vertical light beams. The missing beams locate the touch.'],
      ['Optical imaging','Cameras detect a shadow. Combining the views locates the pointer.'],
      ['Acoustic waves','The finger absorbs some of a sound wave travelling across the surface. The timing of the loss helps locate the touch.']])+
    model('Try a ticket machine.','The broken beams give (5, 2). A ticket button covers columns 4–6 and rows 1–3. Explain what the controller reports and how the app chooses an action.'));
  demo('vr-headset',2,'Virtual reality headset and viewpoint tracking',{label:'Head tracking',values:['Working','Signal lost']},3,(i,v)=>{
    const turned=i===2 && !v;
    const diagram=fig('<div class="hw-room '+(turned?'view-right':'')+'"><img src="photos/vr-room.webp" alt="'+(turned?'The cube is left of centre and the doorway is central.':'The cube is in the centre and the doorway is on the right.')+'"></div>',
      'Displayed view · '+(i===0?'head faces forward':'head turned right')+' · '+(turned?'updated viewpoint':'original viewpoint'));
    const s=[
      ['Give each eye its own view','Screens inside a VR headset show the virtual scene through lenses. Slightly different left-eye and right-eye images provide depth cues. This diagram shows one view.','Someone speaks from the doorway on your right. Where should you see the door and hear the voice when you turn to face it?'],
      ['Measure the movement','A gyroscope senses rotation. An accelerometer measures acceleration. The processor uses tracking data to estimate the speed and direction of head movement.','When tracking works, which way should the virtual camera turn?'],
      [v?'The display is stuck':'Render the updated scene',v?'The displays can still show a sharp image. With head tracking lost, the processor has no new head orientation for this update.':'The processor renders new views for the head’s orientation. The doorway is now near the centre and the stationary cube has moved left in the image.','Switch the tracking condition. Find the cube and doorway again.']
    ][i];
    return layout(diagram,copy(...s));
  });
  add('vr-summary','Virtual reality input and output',
    table(['Component','Information or action','Explain its use'],[
      ['Gyroscope / accelerometer','Rotation / acceleration of the headset','The processor estimates movement and redraws the view.'],
      ['Inward-facing camera, if fitted','Images of the eye','Software tracks gaze to select an object without a head turn.'],
      ['Displays and lenses','A separate view for each eye','The two views represent slightly different viewpoints and give a sense of depth.']])+
    model('Explain a changed view.','I turn towards the voice on my right. The gyroscope detects my turn. The processor centres the doorway and adjusts both speakers so I hear the voice straight ahead.'));

  function laserDiagram(stage,cold) {
    const darkDot=(x,y)=>circle(x,y,5,'#252a28','#252a28');
    let d=txt(65,26,'Laser')+rect(38,34,55,17,'#c6d2c9')+txt(204,26,'Toner')+rect(181,35,46,18,'#525e58');
    d+=circle(143,100,44,'#dfebe2')+circle(143,100,5,'#5e7365')+txt(143,105,'','hw-small');
    d+=txt(65,103,'Drum')+path('M86 100H95');
    d+=path('M30 151H350 M340 145L350 151L340 157',ink,2)+txt(72,178,'Paper moves →');
    d+=circle(257,138,11,cold?'#adc0bc':'#efb870')+circle(257,166,11,cold?'#adc0bc':'#efb870')+txt(258,193,'Fuser rollers');
    d+=path('M188 116C178 135 168 138 158 141 M161 135L158 141L165 142',green,2);
    if(stage===0) d+=txt(144,106,'− − −');
    if(stage===1) d+=path('M92 47L130 60',gold,4)+circle(130,60,5,'white',gold);
    if(stage===2) d+=path('M193 57L176 75',gold,2)+darkDot(177,73)+darkDot(180,77);
    if(stage===3) d+=darkDot(152,146)+darkDot(160,146)+txt(157,181,'Loose','hw-small');
    if(stage===4) d+=darkDot(322,146)+darkDot(331,146)+txt(331,178,cold?'Loose':'Bonded','hw-small');
    return svg(d,'Laser printer schematic with charged drum, laser, toner, moving paper and fuser. Toner position changes at each step.');
  }
  demo('laser-printer',2,'Laser printer and the toner path',{label:'Fuser',values:['Heated','Cold']},5,(i,v)=>{
    const s=[
      ['Charge the drum','The printer turns the page data into a dot pattern. A roller gives the rotating light-sensitive drum an even charge.','Where will the printer first make the invisible image?'],
      ['Expose the image','The laser scans selected spots on the drum. Light changes the charge at those spots and forms an electrostatic image.','Trace the light beam. Which surface did it reach?'],
      ['Develop the image','Charged toner powder sticks to the selected areas of the drum because of the charge differences. The drum now carries the visible pattern.','Which material must move from drum to paper?'],
      ['Transfer the toner','An electrical charge behind the sheet attracts toner from the drum to the paper. The powder still sits loosely on the paper.','Predict whether it will stay attached with the selected fuser setting.'],
      [v?'Loose image':'Permanent image',v?'The rollers are cold. The sheet received the toner pattern, but the powder can rub off because it was not heat-bonded.':'The fuser rollers apply heat and pressure, bonding the toner to the fibres of the sheet. The drum is cleaned and recharged for reuse.','Compare the two fuser settings. Name the last stage that worked in both.']
    ][i];
    return layout(fig(laserDiagram(i,v),'One image area · schematic side view'),copy(...s));
  });
  const nozzle=photo('nozzle',180,240,[[85,28,133,45,1],[91,64,130,90,2]],'Macro photograph of the nozzle tip and a thin extruded plastic strand.','Nozzle close-up · David Elliott, CC BY 2.0');
  add('3d-nozzle','3D printer nozzle and material',layout(nozzle,'<div>'+legend([
    [1,'A heated nozzle softens plastic filament fed into the tip.'],
    [2,'A strand leaves the tip. During a print, the head and bed move relative to each other to lay it along a planned path.']
  ])+model('Point and predict.','Which route must the nozzle follow to leave an empty hole through a layer?')+'</div>'));
  function buildDiagram(i,thin) {
    const t=thin?.25:.5,required=1.5/t,count=[0,1,Math.ceil(required/2),required][i];
    let d=txt(78,32,'Digital profile')+path('M20 159V102H48V74H106V102H134V159Z',ink,2,'#d5e2d5')+txt(285,32,'Printed layers');
    for (let j=1;j<required;j++) d+=path(`M${j*t<1.0?20:48} ${159-j*t*57}H${j*t<1.0?134:106}`, '#839c89',1,'none','stroke-dasharray="3 3"');
    d+=rect(208,161,154,7,'#a9b9b1');
    for(let j=0;j<count;j++) {
      const wide=(j+.5)*t<1.0;
      d+=rect(wide?223:249,160-(j+1)*t*57,wide?120:68,t*57-1,j%2?'#8daa91':'#c6d8b7',green,1);
    }
    const nY=153-count*t*57;
    d+=path(`M278 ${nY-24}h20l-10 21Z`,ink,2,'#daa467')+txt(195,200,`${count} of ${required} layers · ${(count*t).toFixed(2)} mm built`,'hw-strong');
    return svg(d,'A stepped cross-section and a stack made from the chosen slice thickness. The nozzle rises as the stack grows.');
  }
  demo('3d-printer',2,'3D printer and sliced layers',{label:'Layer thickness',values:['0.50 mm','0.25 mm']},4,(i,v)=>{
    const t=v?.25:.5,n=1.5/t;
    const s=[
      ['Slice a digital model','A designer supplies a 3D model from computer-aided design (CAD) software. Slicing software divides its height into horizontal cross-sections.','Model height 1.50 mm. Divide by the chosen thickness to predict the layer count.'],
      ['Trace one cross-section','The nozzle extrudes heated plastic along x and y paths, starting at the base. A temperature sensor checks that the plastic is hot enough to flow without overheating.','Does the first layer follow the wide base or the narrow top? How thick is that layer?'],
      ['Raise the relative height','After each layer, the nozzle and plate move apart by one layer height along the z axis. The next toolpath follows the shape of the next slice.','Why would repeating the bottom outline on every pass give the wrong part?'],
      ['Complete the physical part',`The layers cool and bond. Here ${n} layers × ${t.toFixed(2)} mm = 1.50 mm. This is additive manufacturing because material is added in successive layers.`,'Switch the layer thickness. What changes if the finished height stays fixed?']
    ][i];
    return layout(fig(buildDiagram(i,v),'Simplified cross-section · vertical scale enlarged'),copy(...s));
  });
  compare('printers-summary','Laser and 3D printer operation',
    table(['Describe','Laser printer','Filament 3D printer'],[
      ['Digital starting point','Page data guides laser exposure on a charged drum.','A digital 3D model is sliced into cross-sections.'],
      ['Where material goes','Toner adheres to the charge pattern and transfers to paper.','A heated nozzle deposits material following each slice.'],
      ['How it finishes','Heated rollers press and bond toner to the sheet.','The printer changes height, repeats the paths for successive layers, and the material sets.']])+
    model('Explain a symptom.','If toner rubs off a correctly patterned page, the transfer stage worked. Check the fuser, which should bond the powder with heat and pressure.'),
    '<p>Each additive process builds successive slices of a digital 3D model. What forms one layer?</p>'+
    table(['Method','Material and action'],[
      ['Fused deposition modelling (FDM)','A nozzle extrudes heated filament along a path. It cools and bonds.'],
      ['Stereolithography (SLA)','A UV laser traces the slice, hardening liquid resin where the beam hits.'],
      ['Digital light processing (DLP)','A projector exposes a whole slice pattern to cure selected liquid resin with light.'],
      ['Selective laser sintering (SLS)','A laser heats selected powder grains so they bond.']])+
    model('Try a model wheel.','The machine has a powder bed. Which method could form each layer? Explain how it can leave a central hole.'));
  task('laser-check',2,'A sheet leaves the printer blank',3,'A technician finds the correct toner pattern on the drum. A clean sheet reaches hot fuser rollers with no toner on it. Identify the stage to inspect. Explain why the drum pattern and the hot rollers support your decision.',
    ['Inspect the transfer of toner from the drum to the sheet.','The correct powder pattern shows that exposure and toner development have already worked.','The fuser can only bond toner already transferred to the sheet.'],
    'Inspect transfer. The drum already carries the correct toner image, so the laser and development stages formed the pattern. The toner has not reached the paper. Hot rollers cannot fix powder that is missing from the sheet.');
  task('printer-check',2,'A replacement spacer',3,'A spacer should be 2.00 mm tall, with its top half narrower than its base. A printer builds four 0.50 mm layers, each using the bottom outline. Predict its height and shape. Explain one change to the instructions.',
    ['Four layers × 0.50 mm gives the intended 2.00 mm height.','The top is too wide because all four layers use the bottom outline.','Use narrower toolpaths for layers 3 and 4 from the corresponding slices of the model.'],
    'The four layers give a height of 2.00 mm. The top stays as wide as the base because the nozzle repeats one outline. Use the narrower cross-sections of the digital model to generate the paths for layers 3 and 4.');
  const diskPhoto=photo('hdd',360,314,[[84,83,31,130,1],[142,81,102,37,2],[182,91,238,56,3],[182,134,244,139,4]],
    'Open hard disk with callouts to platter, spindle, read/write head at the arm tip and actuator arm.','Open magnetic hard disk · photo by Zzubnik, public domain');
  add('hdd-anatomy','Magnetic hard disk components',layout(diskPhoto,legend([
    [1,'The circular platter has a magnetisable coating. Data occupies small regions along circular tracks.'],
    [2,'The spindle rotates the platter. A sector is an addressed part of a track.'],
    [3,'A read/write head flies very close to the surface at the tip of the arm.'],
    [4,'The actuator pivots the arm to place the head over the required track.']
  ])));
  function diskDiagram(i,inner) {
    const cx=121,cy=103,r=inner?42:69,target=i>=2?0:-Math.PI/2;
    let d=circle(cx,cy,82,'#eaf0e7');
    [42,69].forEach(radius=>{d+=circle(cx,cy,radius,'none',radius===r?green:'#9daea1');});
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4+Math.PI/8;
      d+=path(`M${cx+29*Math.cos(a)} ${cy+29*Math.sin(a)}L${cx+78*Math.cos(a)} ${cy+78*Math.sin(a)}`,'#adbbad',1);
    }
    d+=circle(cx,cy,9,'#a9b9ad');
    const tx=cx+Math.cos(target)*r,ty=cy+Math.sin(target)*r;
    d+=circle(tx,ty,7,'#e6a43d',ink);
    const hx=i===0?cx+82:cx+r;
    d+=path(`M260 127L${hx} ${cy}`,dark,8)+path(`M260 127L${hx} ${cy}`,'#c0cec2',3)+circle(hx,cy,3,ink)+circle(260,127,10,'#a9b9ad');
    d+=txt(254,81,'Head')+path(`M239 84L${hx+4} ${cy-3}`)+txt(309,145,'Actuator pivot','hw-small');
    d+=path('M60 42Q78 24 96 22 M90 17L96 22L92 28',green,2);
    d+=txt(194,206,`Target: ${inner?'inner':'outer'} track · gold dot = requested sector`);
    return svg(d,'Top-down hard disk model. Two concentric tracks, a gold target sector, a moving head and the actuator pivot.');
  }
  demo('hdd-operation',2,'Magnetic hard disk access',{label:'Requested sector',values:['Outer track','Inner track']},4,(i,v)=>{
    const s=[
      ['Locate the stored block','The controller converts the requested block address into a location on a platter. The gold dot marks the target sector. The head starts outside both tracks in this model.','Trace the target’s circular track. How far must the head move?'],
      ['Seek to the right track','The actuator has moved the head across the platter. It is now at the correct radius. The target sector is still some distance around the track.','Does the gold dot lie under the head yet? What motion is still needed?'],
      ['Wait for rotation','The turning spindle brings the required sector under the head. Seek time is the time to reach the track. Rotational delay is the wait for the sector.','Point to the exact place where the head can now transfer the block.'],
      ['Read or write the magnetic pattern','For reading, magnetic field changes under the head produce changes in its electrical signal. Electronics decode them into bits. For writing, a current in the head produces a magnetic field that changes the pattern on the surface.','Choose the other track. Step back and compare the two seek positions.']
    ][i];
    return layout(fig(diskDiagram(i,v),'Schematic · the disk rotates clockwise'),copy(...s));
  });
  const flashPhoto=photo('flash',390,219,[[72,65,37,23,1],[187,54,223,19,2],[235,162,296,191,3]],
    'Two views of a USB flash drive circuit board with plug, controller and memory package marked.','USB flash drive circuit board · Ravenperch, CC0');
  add('flash-hardware','Solid-state flash memory components',layout(flashPhoto,legend([
    [1,'The USB connector carries power and data when plugged in.'],
    [2,'A controller receives the address and manages reading, programming and block erasure.'],
    [3,'The flash memory package contains many electronic cells. Removing the drive leaves the stored charge patterns in the cells.']
  ])));
  // Reduced single-level NAND array. A two-bit page makes each affected cell countable.
  const flashPages=['B0/P0','B0/P1','B1/P0','B1/P1'];
  const flashCells=['Cell A','Cell B'];
  const flashSteps=[
    'Choose data for an erased page','Program the selected page','Unplug after programming',
    'Restore power and address a page','Apply the read voltage','Read back the page',
    'Predict the erase boundary','Erase the selected block','Read after erasing'
  ];
  function flashModel(step,settings) {
    const before=['11','00','11','10'];
    const pages=before.slice();
    if(step>=1) pages[settings.writePage]=settings.pattern;
    const programmed=pages.slice();
    if(step>=7) {
      pages[settings.eraseBlock*2]='11';
      pages[settings.eraseBlock*2+1]='11';
    }
    const page=step<=2 ? settings.writePage : step<=5 ? settings.readPage :
      step<=7 ? settings.eraseBlock*2 : settings.verifyPage;
    const bit=pages[page][settings.column];
    return {pages,page,bit,column:settings.column,powered:step!==2,
      chargeLeft:step===7 && programmed[page][settings.column]==='0',
      register:step===5 || step===8 ? pages[page] : null};
  }
  function flashArray(step,m,s) {
    // Four physical word-line ports, drawn at their actual page rows.
    const rowY=[59,87,151,179];
    const erasing=step===7,waiting=step===6;
    const responding=m.register!==null;
    const selectedPages=(!m.powered || waiting)?[]:erasing?
      [s.eraseBlock*2,s.eraseBlock*2+1]:[m.page];
    const active=erasing?gold:responding?'#245683':green;
    const endX=173,controllerX=77,busX=144,busY=116;
    let drawing=txt(203,16,'Page')+txt(259,16,'Cell A')+txt(317,16,'Cell B');
    // Permanent wiring stays visible even when the powered path is inactive.
    drawing+=path('M77 116H144 M144 59V179','#a8b6af',1.5,'none','stroke-dasharray="3 4"');
    for(const y of rowY) drawing+=path('M144 '+y+'H173','#a8b6af',1.5,'none','stroke-dasharray="3 4"');
    for(const block of [0,1]){
      const blockY=25+92*block,eraseTarget=erasing && block===s.eraseBlock;
      let group=rect(173,blockY,172,76,eraseTarget?'#ffefd4':'#fbfcf6',eraseTarget?gold:'#b3c4b8',5);
      group+=txt(184,blockY+14,'Block B'+block,'hw-small','start');
      for(const page of [block*2,block*2+1]){
        const y=rowY[page];
        const enabled=selectedPages.includes(page);
        let row=rect(176,y-11,166,22,enabled?(erasing?'#f7dfb4':'#e1efdd'):'none',enabled?active:'none',3);
        row+=txt(200,y+5,'P'+page%2);
        const bits=[...m.pages[page]].map((bit,col)=>{
          const x=col?316:259, inspect=page===m.page && (step<=2 || col===s.column);
          const label=flashPages[page]+' · '+flashCells[col]+' · '+(bit==='0'?'trapped electrons':'erased');
          let cell=bit==='0'?rect(x-9,y-8,18,16,'#f1c67d','none',4)+txt(x,y+5,'−','hw-strong'):circle(x,y,5,'none',ink);
          if(inspect) cell+='<rect x="'+(x-13)+'" y="'+(y-10)+'" width="26" height="20" rx="4" fill="none" stroke="'+ink+'" stroke-width="1.8" stroke-dasharray="2 2"/>';
          return '<g data-fl-bit="'+bit+'" role="img" aria-label="'+label+'">'+cell+'</g>';
        }).join('');
        const circled=s.predictions[s.eraseBlock].has(page);
        const choice=waiting?' data-fl-predict="'+page+'" role="button" tabindex="0" aria-label="Predict '+flashPages[page]+' will be erased" aria-pressed="'+circled+'"':'';
        const ring=(waiting||erasing)&&circled?'<rect class="fl-guess" x="176" y="'+(y-12)+'" width="166" height="24" rx="6" fill="none" stroke="#765387" stroke-width="2" stroke-dasharray="5 3"/>':'';
        const target=waiting?rect(174,y-13,170,26,'transparent','none',2):'';
        group+='<g class="fl-row '+(enabled&&!erasing?'fl-selected':'')+'" data-fl-page="'+flashPages[page]+'"'+choice+'>'+row+bits+ring+target+'</g>';
      }
      drawing+='<g class="'+(eraseTarget?'fl-target':'')+'">'+group+'</g>';
    }
    // A separate supply lead and switch show why a retained cell can be idle.
    drawing+='<g data-fl-supply="'+(m.powered?'connected':'open')+'">'+rect(3,15,75,24,'#f5f6ee',ink)+txt(41,31,'Supply')+
      path('M40 40V57 M40 74V92',m.powered?green:'#8a9890',2)+circle(40,57,2.5,'white')+circle(40,74,2.5,'white')+
      path(m.powered?'M40 59V72':'M40 72L50 58',m.powered?green:'#777e79',2.6)+txt(60,69,m.powered?'ON':'OFF','hw-small','start')+'</g>';
    const nodeFill=m.powered?'#e2ecdf':'#eeeFec';
    drawing+=rect(2,92,controllerX-2,47,nodeFill,m.powered?ink:'#99a39d',5)+txt(40,111,'SSD')+txt(40,129,'controller');
    if(selectedPages.length){
      const routes=selectedPages.map(page=>`M${controllerX} ${busY}H${busX}V${rowY[page]}H${endX}`).join(' ');
      drawing+='<g data-fl-route="'+(responding?'from-page':'to-array')+'">'+path(routes,active,3);
      if(responding) drawing+=path('M86 111L79 116L86 121',active,3);
      else for(const page of selectedPages){
        const y=rowY[page]; drawing+=path(`M165 ${y-4}L172 ${y}L165 ${y+4}`,active,3);
      }
      const payload=responding?m.register:step===1?s.pattern:erasing?'ERASE':step===4?'TEST':'ADDR';
      drawing+=rect(92,106,43,20,'#fffef8',active,3)+txt(113,121,payload,'hw-small')+'</g>';
    }else{
      // Break the link at the connector; neither an address nor a payload is in flight.
      drawing+=rect(80,101,58,28,'#fffef8','none')+txt(108,120,m.powered?'WAIT':'OFF','hw-small');
    }
    const routeText=!m.powered?'Power off · bus inactive':waiting?'No erase pulse yet':erasing?'Block B'+s.eraseBlock+' · erase pulse':
      responding?flashPages[m.page]+' → controller · '+m.register:
      step===1?'Controller → '+flashPages[m.page]+' · '+s.pattern:
      'Controller → '+flashPages[m.page]+' · '+(step===4?'read test':'select');
    drawing+=txt(174,218,routeText,'hw-strong');
    return '<section class="fl-array"><h3>Page selection</h3>'+
      svg(drawing,routeText+'. A single register transfers a two-bit page.','0 0 350 225',waiting?'group':'img')+
      '<p class="fl-key">'+(waiting||erasing?'Purple dashes = your prediction'+(erasing?' · Gold = erased':''):'− Charged · ○ Erased')+'</p></section>';
  }
  function flashPair(step,m) {
    const word=m.pages[m.page];
    let drawing='';
    [...word].forEach((bit,col)=>{
      const x=col*169+5;
      const charged=bit==='0';
      const caption=step===1?(charged?'Electrons enter':'Programming inhibited'):
        step===2?(charged?'Charge retained':'Stays erased'):'Erased · ready';
      let cell=txt(x+78,17,flashCells[col],'hw-strong')+
        rect(x+16,29,125,20,m.powered?'#d5e4db':'#e1e4df',green,3)+txt(x+78,44,'Control gate')+
        rect(x+10,52,137,39,'#f5e5c7','#b79c64',5)+
        rect(x+18,55,121,33,charged?'#edbb6c':'#fff9ec',gold,3)+
        txt(x+78,68,'Floating gate','hw-small')+
        txt(x+78,83,charged?'−  −  −':'No excess charge','hw-small')+
        rect(x+3,106,151,21,'#e2ebe3',ink,3)+
        rect(x+4,99,51,17,'#c1d6e0',ink,2)+txt(x+29,111,'Source','hw-small')+
        rect(x+109,99,44,17,'#c1d6e0',ink,2)+txt(x+131,111,'Drain','hw-small')+
        path(`M${x+56} 102H${x+108}`,'#91a396',1.5,'none','stroke-dasharray="3 4"');
      if(step===1 && charged)
        cell+='<g data-fl-electrons="incoming">'+path(`M${x+78} 101V89 M${x+73} 95L${x+78} 89L${x+83} 95`,gold,3)+'</g>';
      cell+=txt(x+78,148,caption,'hw-small');
      drawing+='<g data-fl-cutaway="'+col+'" data-fl-charge="'+(charged?'trapped':'erased')+'">'+cell+'</g>';
    });
    return '<section class="fl-cell"><h3>Magnified page · '+flashPages[m.page]+'</h3>'+
      svg(drawing,'Cell A and Cell B under the same page control signal. Each lower bar is a floating gate inside insulation.','0 0 340 160')+
      '<p class="fl-key">Insulation surrounds each floating gate.</p></section>';
  }
  function flashCrossSection(step,m) {
    const charged=m.bit==='0';
    const reading=[4,5,8].includes(step);
    const conducting=reading && !charged;
    const pulse=reading?'Test voltage':step===7?'Gate at 0 V':'Idle';
    let d=rect(17,97,260,34,'#e2ebe3',ink,4);
    d+=rect(26,88,53,22,'#c1d6e0',ink)+rect(214,88,54,22,'#c1d6e0',ink);
    d+=txt(52,103,'Source','hw-small')+txt(241,103,'Drain','hw-small');
    d+=rect(78,35,137,48,'#f5e5c7','#b79c64',6);
    d+=rect(85,48,123,21,charged?'#edbb6c':'#fff9ec',gold);
    d+=txt(147,63,charged?'−  −  −  −':'No excess charge','hw-small');
    d+=rect(76,11,142,22,'#d5e4db',green)+txt(147,26,'Control gate');
    d+=path('M218 21H244')+txt(248,26,pulse,'hw-small','start');
    d+=path('M209 58H242','#8a6a37')+txt(246,63,'Floating gate','hw-small','start');
    d+=path('M77 75H59L48 63','#8a6a37')+txt(4,59,'Insulator','hw-small','start');
    if(m.chargeLeft) d+=path('M148 71V92 M143 85L148 92L153 85',gold,3);
    if(conducting) d+=path('M210 94H83 M91 88L83 94L91 100',green,3);
    else d+=path('M82 94H211','#91a396',1.5,'none','stroke-dasharray="3 4"');
    let readout;
    if(reading) readout=conducting?'Current flows at the test voltage':'No detectable current at the test voltage';
    else if(step===7) readout=m.chargeLeft?'Trapped electrons leave during erase':'Cell is already in the erased state';
    else readout='Transistor channel between source and drain';
    if(step===7) d+=txt(149,121,'Erase bias on substrate','hw-small');
    d+=txt(163,153,readout,'hw-small');
    return '<section class="fl-cell"><h3>Magnified cell · '+flashPages[m.page]+' · '+flashCells[m.column]+'</h3>'+
      svg(d,'Floating-gate transistor, '+pulse+'. '+readout,'0 0 334 165')+
      '<p class="fl-key">One bit per cell</p></section>';
  }
  function flashSelect(key,label,choices,value,disabled=false) {
    return '<label>'+label+' <select data-fl-setting="'+key+'"'+(disabled?' disabled':'')+'>'+
      choices.map(([v,t])=>'<option value="'+v+'"'+(v===value?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  }
  function flashControls(step,s) {
    let out='';
    if(step===0)
      out=flashSelect('pattern','Write data',[['01','01'],['10','10']],s.pattern)+
        flashSelect('writePage','Write address',[[0,flashPages[0]],[2,flashPages[2]]],s.writePage);
    if(step>=3 && step<=5)
      out=flashSelect('readPage','Read address',flashPages.map((p,i)=>[i,p]),s.readPage);
    if(step===6) out=flashSelect('eraseBlock','Erase address',[[0,'Block B0'],[1,'Block B1']],s.eraseBlock);
    if(step===8)
      out=flashSelect('verifyPage','Read address',flashPages.map((p,i)=>[i,p]),s.verifyPage);
    return step<3?out:out+flashSelect('column','Magnify',[[0,'Cell A'],[1,'Cell B']],s.column);
  }
  function flashExplain(step,m,s) {
    const pageName=flashPages[m.page], block='B'+s.eraseBlock;
    const remaining='B'+(1-s.eraseBlock);
    const texts=[
      ['Part 3 is a NAND flash chip. Our solid-state drive (SSD) model uses this kind of chip. Its controller selects one of two pages per block. B0/P0 means block 0, page 0.',
        'For data '+s.pattern+', which cell in '+pageName+' needs trapped charge to represent 0?'],
      ['To write '+s.pattern+', a pulse traps electrons for 0. A 1 stays erased.',
        'Which cell received electrons?'],
      ['Insulation traps charge even when unplugged. Without power the controller cannot select, test or read a page.',
        'Which cell still holds charge? What must be powered before its state can be read?'],
      ['Each transistor is a switch. Enough gate voltage lets current flow between source and drain.',
        'Switch pages. Which row is outlined? Did any stored bits change?'],
      ['Trapped charge raises the voltage needed to conduct. Only erased cells conduct at this test voltage.',
        'Inspect A and B. Predict the register bits.'],
      ['The sense circuit records current as 1 and no current as 0.',
        'Read '+pageName+' in order, A then B. Try a different read address.'],
      ['Select the pages that an erase of '+block+' will affect. Select again to undo.',
        'Which two pages will become 11? Name one page outside '+block+' whose data should survive.'],
      ['Erase removes excess charge from both pages in '+block+'. Cells in '+remaining+' keep their previous states.',
        'Compare the two block outlines. Predict the readback from each erased page.'],
      ['A powered page read checks the result. The register shows the bits decoded from the selected page.',
        'Read both pages in '+block+', then switch to '+remaining+'/P1. Which earlier pattern survived?']
    ][step];
    return '<div class="fl-explain"><p>'+texts[0]+'</p><p class="fl-predict">'+texts[1]+'</p></div>';
  }
  const flashLab={
    id:'flash-operation',unit:2,title:'Solid-state flash memory read and write',
    frames:flashSteps.map(()=>({html:'<div class="fl-lab"></div>'})),
    mount(root,experiment={}) {
      const settings=experiment.flash??={pattern:'01',writePage:0,readPage:0,eraseBlock:0,verifyPage:0,column:0,predictions:[new Set(),new Set()]};
      function draw(step) {
        const m=flashModel(step,settings);
        const address=step===2?'None':step===6||step===7?'Block B'+settings.eraseBlock:flashPages[m.page];
        const port=(label,value,attr)=>'<span><small>'+label+'</small><strong '+attr+'>'+value+'</strong></span>';
        const bus='<div class="fl-bus">'+port('Power',m.powered?'ON':'OFF','data-fl-power')+
          port('Command address',address,'data-fl-bus')+port('Read register',m.register??'—','data-fl-reg')+'</div>';
        root.querySelector('.fl-lab').dataset.step=step;
        const array=flashArray(step,m,settings);
        const focus=step===0 ?
          '<section class="fl-intro"><h3>USB flash drive</h3>'+flashPhoto+'</section>'+
          '<section class="fl-page"><h3>Erased page · '+address+'</h3><div class="fl-bits"><span>Cell A <b>1</b></span><span>Cell B <b>1</b></span></div>'+
          '<p>One bit per cell. Both start at 1. Write '+settings.pattern+' in order, A then B.</p><details><summary>Locate this page in its block</summary>'+array+'</details></section>' :
          array+(step<3?flashPair(step,m):flashCrossSection(step,m));
        root.querySelector('.fl-lab').innerHTML='<div class="fl-top"><h2>'+flashSteps[step]+'</h2><div class="fl-controls">'+flashControls(step,settings)+'</div></div>'+
          '<div class="fl-columns">'+focus+'<section class="fl-controller"><h3>Controller readings</h3>'+bus+flashExplain(step,m,settings)+'</section></div>';
      }
      function change(event) {
        const input=event.target.closest('[data-fl-setting]');
        if(!input) return;
        const key=input.dataset.flSetting;
        const step=Number(root.querySelector('.fl-lab').dataset.step);
        settings[key]=key==='pattern'?input.value:Number(input.value);
        if(key==='writePage'){
          settings.readPage=settings.writePage;
          settings.eraseBlock=settings.writePage/2;
          settings.verifyPage=settings.writePage;
        }
        if(key==='eraseBlock') settings.verifyPage=settings.eraseBlock*2;
        draw(step);
        root.querySelector('[data-fl-setting="'+key+'"]').focus({preventScroll:true});
      }
      function predict(event) {
        const row=event.target.closest('[data-fl-predict]');
        if(!row) return;
        if(event.type==='keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
        event.preventDefault();
        const page=Number(row.dataset.flPredict);
        const pages=settings.predictions[settings.eraseBlock];
        if(pages.has(page)) pages.delete(page);
        else pages.add(page);
        draw(6);
        root.querySelector('[data-fl-predict="'+page+'"]').focus({preventScroll:true});
      }
      root.addEventListener('change',change);
      root.addEventListener('click',predict);
      root.addEventListener('keydown',predict);
      root.drawFlashStep=draw;
      return ()=>{
        root.removeEventListener('change',change);
        root.removeEventListener('click',predict);
        root.removeEventListener('keydown',predict);
        delete root.drawFlashStep;
      };
    },
    onFrame(root,step){root.drawFlashStep(step);}
  };
  slides.push(flashLab);
  function opticalDiagram(i,write) {
    const pulse=write && i===1, reading=i>0 && !pulse;
    // The selected track stays fixed in both views. Darker marks reflect less in this example.
    const marks=[false,true,!write || i>0,false,true];
    let d=circle(77,91,71,'#e8efdf')+circle(77,91,9,'#fff');
    const parts=[];
    for(let j=0;j<=120;j++){
      const a=j*Math.PI/15,r=14+0.43*j;
      parts.push((j?'L':'M')+(77+r*Math.cos(a)).toFixed(2)+' '+(91+r*Math.sin(a)).toFixed(2));
    }
    d+=path(parts.join(' '),'#819983',1.4);
    d+=path('M18 44Q35 22 61 16 M54 12L61 16L57 22',green,2)+txt(77,183,'Spiral track');
    const spot=77+14+0.43*90;
    d+=path(`M${spot} 91L184 122 M${spot} 91L184 146`,'#758d7f',1.5,'none','stroke-dasharray="3 3"');
    d+=circle(spot,91,5,i?'#ffca6c':'white')+txt(77,205,'Disc surface');
    d+=txt(216,16,!i?'Laser':pulse?'Write laser':'Read laser')+txt(350,16,'Detector');
    d+='<g transform="translate(236 57) rotate(-33)">'+path('M-5 -32V-23 M5 -32V-23')+
      rect(-11,-23,22,20,dark,ink,2)+path('M-9 -3Q0 6 9 -3Z',ink,1.6,'#ffd48a')+'</g>';
    d+='<g transform="translate(336 57) rotate(33)">'+path('M-8 -30V-18 M8 -30V-18')+
      rect(-17,-18,34,9,dark,ink,1)+path('M-12 -9Q0 9 12 -9Z',ink,2,reading?'#91c6a1':pale)+'</g>';
    d+=rect(186,134,200,14,'#dae3d7',ink,1);
    marks.forEach((mark,n)=>{
      d+=rect(186+40*n,126,40,8,mark?dark:'#fff9d6',ink,1);
    });
    d+=path('M278 121V117H294V121 M278 151V155H294V151',ink,2);
    if(i) {
      d+=path('M236 56L286 126 M253 89L262 92L262 83',pulse?'#ad4b15':gold,pulse?4:2.5);
      if(reading) d+=path('M286 126L336 56 M310 84L319 80L320 90',green,2.5);
    }
    d+=txt(286,84,!i?'Target':pulse?'Write':'Read');
    d+=txt(286,174,i===2?'Detector signal':'Track under the head');
    if(i===2) {
      d+=txt(179,194,'High','','end')+txt(179,217,'Low','','end');
      const trace=marks.map((mark,n)=>`${n?'V':'M186 '}${mark?213:189}h40`).join(' ');
      d+=path(trace,green,3);
    } else {
      d+=txt(286,201,!i?'Laser off':pulse?'Mark formed':'Light reflected','hw-strong');
    }
    return svg(d,'Disc spiral and magnified track. '+(!i?'Laser off.':pulse?'A strong pulse darkens the selected spot.':
      'A low-power laser illuminates the track. Light returns to the detector.'+(i===2?' A darker section gives a lower signal.':'')),'0 0 395 225');
  }
  demo('optical-disc',2,'Optical disc reader and writer',{label:'Operation',values:['Read','Write']},3,(i,v)=>{
    const s=[
      ['Position the optical head','The disc spins rapidly. The optical head follows the spiral outwards from near the centre. A lens focuses the laser onto the spot between the brackets.',v?'Find the pale area between the brackets. What will a write pulse change?':'Find the dark area between the brackets. Which part of the head will receive the reflected light?'],
      [v?'Change the recording layer':'Sense reflected light',v?'A higher-power pulse changes the recording layer on this recordable disc. The new mark reflects less light in this example.':'A low-power laser illuminates the track. The detector senses changes in reflected light as different regions pass under the head. On a pressed disc, pits and lands produce the pattern.','The dark regions here reflect less light. Where will the detector signal be lowest?'],
      [v?'Read the mark later':'Recover the data',v?'The mark remains without power. A later low-power read detects it. Rewritable discs use material whose optical state can be changed back.':'The detector converts reflected light into an electrical signal. Drive electronics decode the changes in the signal to recover the stored bits.',v?'Match the trace to the dark marks. Compare the write pulse with the weaker read beam.':'Pits on a pressed disc are fixed. Press Reset, then select Write at step 1 for a recordable disc. Watch the spot change in step 2 and read it in step 3.']
    ][i];
    return layout(fig(opticalDiagram(i,v),'Schematic · darker marks reflect less light here'),copy(...s));
  });
  compare('storage-mechanisms-summary','Magnetic, flash and optical storage',
    table(['Operation','Magnetic hard disk','Solid-state flash','Optical disc'],[
      ['Select','Seek to a circular track, then wait for the sector.','Select electronic cell addresses.','Spin the disc and position the head on the spiral track.'],
      ['Read','Sense changes in magnetic field.','Test whether the addressed cell conducts.','Detect changes in reflected light.'],
      ['Write','Change the surface magnetisation.','Program charge states. Blocks can be erased electrically.','Use laser energy to change a compatible recording layer.']])+
    model('Describe a read.','Give the positioning step, the change sensed and how the signal becomes data.'),
    table(['Flash memory','How the parts work'],[
      ['Array · NAND and NOR','Look across the block. NAND links cells in strings. NOR gives parallel paths to individual locations.'],
      ['Cell · Floating gate','Zoom in on one cell. Insulation traps electrons even without power. Charge changes the voltage needed for current to flow.'],
      ['Cell · Control gate','An applied voltage controls conduction. At the test voltage, the circuit senses current to read a bit.'],
      ['Cell · Two-transistor design','In this design one transistor stores the bit and one selects the cell. Other designs can share selection circuitry.']])+
    model('Try a camera card.','Which gate keeps the charge while unplugged? Which gate receives the test voltage during a read?'));
  add('storage-summary','Magnetic and solid-state storage choices',
    table(['Requirement','Relevant property','Consequence'],[
      ['A portable device will be knocked','Flash has no moving head or spinning platter.','Mechanical shocks are less likely to disrupt a transfer.'],
      ['A very large collection is kept','Magnetic hard disks often cost less per unit of capacity.','At the same required capacity the purchase cost may be lower.'],
      ['Data is repeatedly overwritten','Flash cells have a finite program/erase endurance.','Compare the expected write load with the rated endurance. An HDD may outlast flash under sustained rewriting.']])+
    model('Justify for a field sampler.','It is carried while sampling. Flash has no head that must stay above a spinning platter, so jolts during a measurement are less likely to disrupt the recording.'));
  task('flash-check',2,'A data logger is unplugged',3,'A logger saves two bits in a flash drive. The drive is then unplugged. In this design, a cell that conducts at the test voltage represents 1. When power returns, the first addressed cell conducts and the second does not. Write the stored bits in order. Explain how the state survives and why power is needed to read it.',
    ['The bits are 10 in the order specified.','An insulated region retains the stored charge state without continuing power.','Powered circuitry applies the test voltage and senses conduction to distinguish the states.'],
    'The logger reads 10. Insulating regions keep the cells’ charge states while the logger is unplugged. After power returns, the controller selects the cells, applies a test voltage and senses which cell conducts.');
  task('storage-check',2,'A removable exhibit disc',3,'A museum has a pressed read-only disc and a compatible blank recordable disc. Which can receive a new audio guide in a writer? Explain the physical action and how a drive later detects the result.',
    ['Choose the blank compatible recordable disc.','The write laser alters selected regions of its recording layer.','During reading, a lower-power beam is reflected differently by recorded regions and the detector supplies a signal to decode.'],
    'Use the blank recordable disc. The writer changes the recording layer at selected spots with higher-power laser pulses. A reading beam later reflects differently from those regions. Its detector supplies the signal that the drive decodes.');
  function sensorViews() {
    const room = rect(12,12,148,91,'#e0f1f6') + path('M35 12V67q6 10 12 0V12',ink,2,'white') +
      circle(41,68,7,gold) + path('M41 66V43',gold,3) + rect(77,32,57,36,'white') + txt(105,55,'9 °C','hw-strong');
    const seat = path('M24 12H43V64H150V91H24Z',ink,3,grey) + rect(47,53,94,10,gold) +
      path('M62 10V26Q58 49 74 49H141V86H162V43Q162 32 145 31H96V10',ink,2,'#d8e8d7') +
      path('M82 20v17m-5-5 5 5 5-5 M111 36v10m-4-4 4 4 4-4',ink,2) + path('M37 92v16M129 92v16');
    const belt = rect(20,78,135,22,grey) + [32,58,85,111,140].map(x=>circle(x,89,7,'white')).join('') +
      rect(6,31,18,35,pale) + rect(150,31,18,35,pale) + rect(66,19,48,57,'#f7d8a1') +
      path('M24 48H65',gold,3,'none','stroke-dasharray="5 4"') + circle(150,48,4,green);
    const mic = path('M58 26Q96 55 58 84M38 34Q64 55 38 76M18 40Q36 55 18 70',green,3) +
      rect(96,26,38,58,grey,ink,16) + path('M92 31Q75 55 92 79',gold,4) +
      path('M85 73Q114 109 144 73M115 91V104H91M115 104H139',ink,3);
    return '<div class="hw-sensors">'+[
      [room,'Cold room · probe in air'], [seat,'Seat · pad under load'],
      [belt,'Conveyor · beam blocked'], [mic,'Microphone · vibrating diaphragm']
    ].map(([art,label])=>fig(svg(art,label,'0 0 175 116'),label)).join('')+'</div>';
  }
  demo('sensors',4,'Temperature, pressure, infra-red, sound and light sensors',null,2,i=>
    i===0 ? sensorViews()+'<p>Point to each sensor. Which could detect a load on a tray? An infrared proximity sensor can detect a nearby object by reflected light. Which scene uses a beam instead?</p>' :
    table(['Sensor','What changes?','Possible decision'],[
      ['Temperature','Air temperature at the probe','9 °C exceeds the 6 °C limit.'],
      ['Pressure','Pressure on the seat pad','A pressed pad can indicate an occupied seat.'],
      ['Infra-red (IR)','Light reaching the receiver','Count a parcel as it interrupts a beam.'],
      ['Sound','Air pressure at the diaphragm','Speech software can recognise a stop command.'],
      ['Light sensor','Visible light intensity','Switch on lamps below a daylight threshold.']])+
    model('Check.','A gallery logs fading daylight and counts visitors. Choose two sensors. Sample the entrance beam repeatedly. Clear → blocked → blocked → clear → blocked. Count only each change from clear to blocked. How many visitors, assuming a gap between them?'));
  add('actuators','Sensors, actuators and a controller',
    layout(fig(loopDiagram(1,0),'Heater just switched on · sample held'),
      table(['Part','Input','Output'],[
        ['Sensor','Water at 19&nbsp;°C','Analogue signal'],
        ['ADC','Probe signal','Digital reading'],
        ['Controller','19&nbsp;°C, target 20&nbsp;°C','ON command'],
        ['Actuator','Switched power','Heat enters water']]))+
    '<p>The probe senses the water temperature. The ADC digitises its signal. The controller switches power to the heater, which acts as the actuator.</p>'+
    model('Predict.','If a motorised valve replaces the heater and jams, does an OPEN command prove the water warmed?'),4);
  function tankReadings(step,mode) {
    const water = step>=2 && mode===0 ? 21 : 19;
    const sample = step>=3 ? water : 19;
    const command = !step ? 'Waiting' : mode===2 ? 'LOW' : sample<20 ? 'ON' : 'OFF';
    return {water,sample,command};
  }
  function loopDiagram(step,mode) {
    const {water,sample,command}=tankReadings(step,mode);
    const monitor=mode===2, failed=mode===1 && step>=2;
    const sampling=step===0 || step===3, powered=command==='ON', heating=powered && mode===0;
    const colours={sense:green,drive:'#315d86',heat:'#a64b17',idle:'#697e76'};
    const node=(id,shape)=>'<g data-tank-node="'+id+'">'+shape+'</g>';
    const arrow=(from,to,d,kind)=>path(d,colours[kind],2.5,'none',
      'data-tank-link="'+from+' '+to+'" marker-end="url(#tank-'+kind+')"'+(kind==='idle'?' stroke-dasharray="5 4"':''));
    let d='<defs>'+Object.entries(colours).map(([kind,colour])=>
      `<marker id="tank-${kind}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${colour}"/></marker>`
    ).join('')+'</defs>';

    // The probe senses the water continuously. Only a fresh sample updates the controller.
    d+=path('M8 64V173Q8 187 23 187H207Q222 187 222 173V64',ink,3);
    d+=path('M10 77Q36 72 63 77T116 77T169 77T220 77V172Q220 185 206 185H23Q10 185 10 172Z','#6d98a5',1,'#d6eaf0');
    d+=node('water',rect(80,87,126,31,'#effaff','#53818b'))+txt(143,108,'Water '+water+' °C','hw-strong');
    d+=node('probe',rect(31,54,16,77,'#dbe2d6',ink,8))+txt(48,51,'Probe','','start');
    d+=node('adc',rect(118,10,53,32,pale))+txt(144,31,'ADC');
    d+=node('controller',rect(248,6,146,82,pale))+txt(321,26,'Controller','hw-strong')+
      txt(321,51,(monitor?'Limit':'Target')+' 20 °C')+txt(321,76,'Sample '+sample+' °C','hw-strong');
    d+=arrow('water','probe','M80 103H47','sense')+arrow('probe','adc','M39 54V26H118','sense')+
      txt(78,18,'Analogue')+arrow('adc','controller','M171 26H248',sampling?'sense':'idle')+txt(209,18,'Digital');
    d+=txt(153,63,sampling?'New sample':'Sample held');

    if(monitor) {
      d+=node('display',rect(257,144,128,37,command==='LOW'?'#ffe2a5':'#edf1e8'))+
        txt(321,168,step?command:'—','hw-strong')+txt(321,204,'Warning display');
      d+=arrow('controller','display','M321 88V144',step?'drive':'idle')+txt(330,120,step?'Alert':'Waiting','','start');
    } else {
      d+=node('switch',rect(257,144,128,37,'#e6eef5','#315d86'))+txt(321,168,'Power switch');
      d+=arrow('controller','switch','M321 88V144',step?'drive':'idle')+txt(330,120,command,'hw-strong','start');
      d+=node('heater',rect(91,148,104,30,heating?'#fff0cb':'#f1f4f4',ink,5));
      d+=path('M98 163H109L116 155L127 171L138 155L149 171L160 155L171 171L178 163H188',heating?colours.heat:dark,3);
      d+=arrow('switch','heater','M257 163H195',powered?'drive':'idle');
      if(heating) d+=arrow('heater','water','M143 148V118','heat')+txt(154,138,'Heat','','start');
      if(failed) d+=circle(143,163,13,'white','#973b30')+path('M137 157L149 169M149 157L137 169','#973b30',3);
      d+=txt(143,205,failed?'Heater failed':'Heater')+txt(321,205,powered?'Power on':'Power off');
    }
    const output=monitor?'Warning display '+command:'Heater command '+command+'. '+
      (failed?'Failed heater, no heat':heating?'Heater supplies heat':'No heat');
    return svg(d,'Water '+water+' °C. Probe to ADC to controller. '+(monitor?'Limit':'Target')+' 20 °C. '+
      (sampling?'New':'Held')+' sample '+sample+' °C. '+output+'.','0 0 400 212');
  }
  const tankModes=['Working heater','Failed heater','Warning only'];
  function tankComparison(step,mode) {
    const rows=tankModes.map((name,i)=>{
      const r=tankReadings(step,i);
      return [i===mode?'<strong>'+name+'</strong>':name,r.water+' °C',r.sample+' °C',r.command];
    });
    return '<div class="hw-tank-compare">'+table(['System','Water','Last sample','Output'],rows,false)+'</div>';
  }
  demo('monitoring-control',4,'Monitoring, control and feedback',{label:'Tank system',values:tankModes,recallChoice:true},4,(i,v)=>{
    const s=[
      ['Measure the water','The probe senses 19 °C. The ADC sends the controller a digital reading.',v===2?'Below 20 °C, what should the display show?':'The target is 20 °C. Should the heater switch on?'],
      ['Apply the rule',v===2?'Below 20 °C the display shows LOW. A person decides whether to act.':'Below 20 °C the controller sends ON. At 20 °C or above it sends OFF.','Will this output change the water temperature?'],
      ['Observe the result',v===0?'The heater warms the water to 21 °C. The controller still holds the 19 °C sample.':v===1?'The heater receives power but produces no heat. The water stays at 19 °C.':'The warning stays on. No one acts, so the water stays at 19 °C.','Predict the next sample and output.'],
      ['Use the next reading',v===0?'The probe now reports 21 °C. This feedback makes the controller switch the heater off.':v===1?'The probe still reports 19 °C. The controller keeps requesting heat. An ON command cannot prove the heater worked.':'The probe still reports 19 °C. The display warns again. The system monitors the water without heating it.','Which output changed the next reading?']
    ][i];
    return '<div class="hw-layout hw-tank-scene">'+fig(loopDiagram(i,v),'Water tank · dashed arrows are inactive')+tankComparison(i,v)+copy(...s)+'</div>';
  });
  demo('feedback-rule',4,'Feedback with two temperature thresholds',null,5,step=>{
    let heater='OFF';
    const rows=[17,19,20,19].map((water,index)=>{
      const before=heater;
      if(water<18) heater='ON';
      if(water>=20) heater='OFF';
      const rule=water<18?'Switch on':water>=20?'Switch off':'Hold';
      return [water+' °C', index<=step?before:'—', index<step?rule:'?', index<step?heater:'?'];
    });
    return '<p>Start OFF. Below 18 °C switch on. At 20 °C or above switch off. Otherwise hold the previous state.</p>'+
      table(['Water','Before','Rule applied','After'],rows,false)+
      (step<4 ? model('Reading '+(step+1)+'.','Predict the output at '+rows[step][0]+'. Which state will the next reading inherit?') :
        model('Why does the heater stay on at the first 19 °C reading but stay off at the second?','At 19 °C the controller keeps the previous state. It was ON after 17 °C and OFF after 20 °C.'));
  });
  add('control-summary','Monitoring and control systems compared',
    table(['Question','Monitoring','Closed-loop control'],[
      ['What is sensed?','A sensor measures a condition.','A sensor measures the condition under control.'],
      ['What happens to the reading?','Display, log or trigger an alert.','Use a rule to control an actuator.'],
      ['What changes next?','A person may act on the alert.','The action can change the condition. Measure again to decide what to do.']])+
    model('Justify the classification.','A camera monitors animal movement and controls recording. Filming leaves movement unchanged. A motor moves a parcel clear of a beam. The restored beam stops the motor. Which action affects the next reading?'),
    4);
  task('sensor-check',4,'Transporting musical instruments',4,'A shipping case must record whether its contents got too hot, even inside a silent vehicle. It must also flag a loud bang that may damage the contents even if the air stays cool. Choose one sensor for each requirement and explain what the system would do with each reading.',
    ['Select a temperature sensor for the heat requirement.','Compare the measured internal air temperature with the allowed maximum and log a breach.','Select a sound sensor or microphone for the bang.','Compare the measured sound level with the noise threshold and flag the event.'],
    'Place a temperature sensor inside the case. Compare each temperature reading with the limit and record any excess. A sound sensor measures changes in sound level. Flag the time when a sudden loud sound crosses the noise threshold.');
  task('control-check',4,'A timed extractor fan',3,'A fan runs for five minutes after a timer starts. There is no air sensor. A redesign will keep humidity below a limit automatically. Explain why the timer alone cannot do this reliably and how the redesign should use feedback.',
    ['A fixed time gives no measurement of the humidity actually reached.','Measure humidity with a suitable sensor and compare its reading with the limit.','Control the fan using repeated measurements so its action can change in response to the actual humidity.'],
    'Five minutes may leave the room too damp because the timer has no humidity reading. Measure humidity, compare it with the limit and run the fan when it is too high. Measure again after moving the air and stop the fan when the humidity is low enough.');
  window.DeviceSlides=slides;
})();
