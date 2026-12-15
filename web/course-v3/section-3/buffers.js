(() => {
  'use strict';

  const blocks = ['A','B','C','D','E','F'];
  // The block being written is outside the waiting slots. At each boundary,
  // complete one write, take the FIFO head and refill the freed slot immediately.
  function routeState(slots, elapsed, rate) {
    if (elapsed === null) return {sender:blocks, queue:[], writing:null, written:[], freeAt:null};
    const count = Math.min(blocks.length, Math.floor(elapsed * rate));
    const end = Math.min(blocks.length, count + 1 + slots);
    return {
      written:blocks.slice(0,count), writing:blocks[count] || null, queue:blocks.slice(count+1,end),
      sender:blocks.slice(end), freeAt:end === blocks.length ? (blocks.length - 1 - slots) / rate : null
    };
  }
  const attr = (name,value) => ' data-' + name + '="' + value + '"';
  const group = (x,y,inside) => '<g transform="translate(' + x + ' ' + y + ')">' + inside + '</g>';
  const txt = (x,y,value,css='') => '<text x="' + x + '" y="' + y + '" class="' + css + '">' + value + '</text>';
  const arrow = (d, head) => '<path class="bf-link" d="' + d + '"/><path class="bf-tip" d="' + head + '"/>';
  function computer(state, elapsed) {
    const busy = elapsed === null ? 'READY' : state.sender.length ? 'WAIT' : 'FREE';
    return '<g class="bf-computer' + (busy === 'FREE' ? ' bf-free' : '') + '">' +
      '<rect class="bf-case" width="65" height="43" rx="4"/><rect class="bf-screen" x="5" y="5" width="55" height="29" rx="1"/>' +
      '<path class="bf-foot" d="M27 43 V49 H18 V53 H48 V49 H38 V43 Z"/>' +
      txt(32.5,24,busy,'bf-screen-word') + '</g>';
  }
  function drive(writing) {
    // A platter, central spindle and pivoting arm identify the disk. The lit
    // indicator and adjacent letter identify which block is being written.
    return '<g class="bf-drive"><rect class="bf-case" x="1" y="1" width="60" height="54" rx="6"/>' +
      '<circle class="bf-platter" cx="25" cy="24" r="18"/><circle class="bf-track" cx="25" cy="24" r="12"/>' +
      '<circle class="bf-spindle" cx="25" cy="24" r="3.4"/>' +
      '<path class="bf-arm" d="' + (writing ? 'M50 43 L28 18 L47 37 Z' : 'M50 43 L52 14 L54 39 Z') + '"/>' +
      '<circle class="bf-spindle" cx="50" cy="43" r="4"/>' +
      '<rect class="bf-led' + (writing ? ' bf-lit':'') + '" x="6" y="48" width="12" height="3" rx="1"/></g>';
  }
  function memory(slots,queue,width) {
    const cell = Math.min(34,(width-16)/slots);
    const start = (width - cell*slots)/2;
    let marks = '<rect class="bf-board" width="' + width + '" height="36" rx="3"/>';
    for (let x=10;x<width-5;x+=8) marks += '<path class="bf-pin" d="M'+x+' 36 v4"/>';
    for (let i=0;i<slots;i++) {
      const x = start+i*cell;
      marks += '<rect class="bf-slot' + (queue[i] ? ' bf-used':'') + '" x="'+(x+2)+'" y="5" width="'+(cell-4)+'" height="25" rx="2"/>'+
        txt(x+cell/2,23,queue[i] || '·','bf-slot-word');
    }
    return marks;
  }
  function blockStrip(x,y,values,compact,mode) {
    const pitch = compact ? 16 : 24;
    const height = compact ? 19 : 25;
    const letters = values.map((value,i) =>
      '<rect x="'+(i*pitch)+'" width="'+(pitch-2)+'" height="'+height+'" rx="2"/>'+
      txt(i*pitch+(pitch-2)/2,compact ? 14 : 19,value,'bf-chip-word')).join('');
    return '<g class="bf-strip bf-'+mode+'" transform="translate('+x+' '+y+')">'+
      (letters || txt(0,compact ? 14 : 19,'—','bf-empty')) + '</g>';
  }
  function diagram(slots,state,elapsed,narrow) {
    const {sender,writing,written,queue,freeAt} = state;
    const availability = elapsed === null ? 'Ready to send' : freeAt === null ?
      (slots ? 'Waiting for space' : 'Waiting for writer') : 'Free since ' + freeAt + ' s';
    let drawing;
    if (narrow) {
      drawing = txt(2,16,'Sender','bf-role') + group(9,22,'<g transform="scale(.78)">'+computer(state,elapsed)+'</g>') +
        arrow('M67 42 h31','M94 38 l6 4 -6 4 Z') + txt(107,16,slots ? 'FIFO · '+slots+' slots' : 'Direct link','bf-role');
      if (slots) {
        drawing += group(106,27,memory(slots,queue,95)) + txt(106,85,'Next out at left','bf-label');
      } else {
        drawing += '<path class="bf-link" d="M106 42 H202"/>' + txt(106,85,'No waiting slots','bf-label');
      }
      drawing += arrow('M208 42 h27','M231 38 l6 4 -6 4 Z') +
        txt(241,16,'Disk writer','bf-role') + group(248,22,'<g transform="scale(.77)">'+drive(writing)+'</g>') +
        txt(2,85,'Unsent','bf-label') + blockStrip(2,91,sender,true,'pending') +
        txt(2,126,elapsed === null ? 'Ready' : freeAt === null ? 'Waiting' : 'Free since '+freeAt+' s','bf-status') +
        txt(237,85,'Writing','bf-label') + blockStrip(287,69,writing ? [writing]:[],true,'current') +
        txt(237,105,'Written','bf-label') + blockStrip(237,111,written,true,'done');
    } else {
      drawing = group(6,38,computer(state,elapsed)) + txt(91,30,'Sender','bf-role') + txt(91,56,'Unsent','bf-label') +
        blockStrip(91,62,sender,false,'pending') + txt(91,110,availability,'bf-status') +
        arrow('M261 68 h49','M303 63 l9 5 -9 5 Z');
      if (slots) {
        drawing += txt(342,30,'FIFO buffer · '+slots+' slots','bf-role') + group(342,49,memory(slots,queue,159)) +
          txt(342,105,'Next out at left','bf-label');
      } else {
        drawing += txt(342,30,'Direct link','bf-role') + '<path class="bf-link" d="M328 68 H515"/>' +
          txt(342,105,'No waiting slots','bf-label');
      }
      drawing += arrow('M528 68 h48','M569 63 l9 5 -9 5 Z') +
        group(599,40,drive(writing)) + txt(676,30,'Disk writer','bf-role') + txt(676,56,'Writing','bf-label') +
        blockStrip(676,62,writing ? [writing]:[],false,'current') + txt(796,56,'Written','bf-label') + blockStrip(796,62,written,false,'done');
    }
    const description = 'Sender holds '+(sender.join(', ') || 'no blocks')+'. '+availability+'. '+slots+
      ' waiting slots. Queue: '+(queue.join(', ') || 'empty')+'. Writing: '+(writing || 'none')+
      '. Written: '+(written.join(', ') || 'none')+'.';
    return '<svg role="img" aria-label="' + description + '" class="bf-schematic ' +
      (narrow ? 'bf-phone':'bf-wide') + '" viewBox="0 0 '+(narrow ? '334 137':'970 119')+'">'+drawing+'</svg>';
  }
  function lane(slots,state,elapsed) {
    const readout = attr('slots',slots) + attr('sender',state.sender.join('')) + attr('queue',state.queue.join('')) +
      attr('writing',state.writing || '') + attr('written',state.written.join('')) +
      attr('free-at',state.freeAt === null ? '' : state.freeAt);
    return '<section class="bf-lane"'+readout+'><h2>'+ (slots ? slots+'-slot buffer' : 'Direct transfer') +
      '</h2>' + diagram(slots,state,elapsed,false) + diagram(slots,state,elapsed,true) + '</section>';
  }
  function commentary(small, elapsed, rate) {
    const capacity = small === 2;
    if (elapsed === null) {
      return capacity ? 'Both disks start with the same six blocks. Only the number of waiting slots changes. How many blocks can each sender hand over immediately?' :
        'The sender offers six equal blocks A–F together. The buffer holds waiting blocks in arrival order, first in, first out (FIFO). Where will B wait once A starts?';
    }
    if (elapsed === 0) {
      return 'Handoffs are instantaneous in this model. The writer takes A, which uses no waiting slot. '+(capacity ?
        'Find the first unsent block on each path. Predict which sender will hand over F first.' :
        'Trace B on each path. Which sender is holding more data while A is being written?');
    }
    if (elapsed * rate >= blocks.length) {
      return 'Both disks finished at '+(blocks.length/rate)+' s. F left the first sender at '+((5-small)/rate)+
        ' s and the four-slot sender at '+(1/rate)+' s. Explain why the senders became free at different times.';
    }
    if (elapsed === 1) {
      return 'Find the block being written, then count the blocks still at each sender. Can the four-slot sender do other work yet? What shows that the disks have made equal progress?';
    }
    if (elapsed === 2) {
      return 'Read the completed sequence from left to right. First in, first out (FIFO) means that the earliest waiting block goes next. Predict the next block to finish.';
    }
    return 'Which sender can do other work now? Find the block being written on each disk. Advance one second and check your prediction against the completed sequence.';
  }
  function bufferSlide(id, title, small) {
    const times = [null,0,1,2,3,4,5,6];
    function paint(root,index) {
      const lab = root.querySelector('.bf-lab');
      const elapsed = times[index];
      const rate = Number(lab.querySelector('select').value);
      lab.dataset.step = index;
      lab.querySelector('.bf-time').textContent = elapsed === null ? 'Before handoff · 0 s' : 'Elapsed · '+elapsed+' s';
      lab.querySelector('.bf-routes').innerHTML = [small,4].map(cap => lane(cap,routeState(cap,elapsed,rate),elapsed)).join('');
      root.querySelector('.bf-predict').textContent = commentary(small,elapsed,rate);
    }
    return {
      unit:3,id,title,
      visual:'<div class="bf-lab"><div class="bf-bar"><strong class="bf-time"></strong>'+
        '<label>Both writers <select name="writer-rate"><option value="1">1 block/s</option><option value="2">2 blocks/s</option></select></label></div>'+
        '<div class="bf-routes"></div></div>',
      frames:times.map(()=>({html:'<p class="bf-predict" aria-live="polite"></p>'})),
      onFrame:paint,
      mount(root,experiment = {}) {
        const lab = root.querySelector('.bf-lab');
        const speed = lab.querySelector('select');
        speed.value = experiment.rate === '2' ? '2' : '1';
        speed.onchange = () => {
          experiment.rate = speed.value;
          paint(root,Number(lab.dataset.step));
        };
      }
    };
  }
  window.BufferSlides = [
    bufferSlide('buffer','Why devices need a buffer',0),
    bufferSlide('buffer-capacity','How buffer capacity affects waiting',2)
  ];
})();
