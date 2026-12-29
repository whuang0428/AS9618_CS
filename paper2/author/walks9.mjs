// Generate the static reading view and the page register from the same functions
// that handle the classroom controls. No network or module loader is needed offline.
import {readFileSync} from 'node:fs';
import api from '../player/section9/lesson.js';
import desk from '../player/section9/desk.js';
import control from '../player/section9/control.js';
import bridge from '../player/section9/bridge.js';
import design from '../player/section9/design.js';
import models from '../labs/9/models.js';

for(const register of [desk,control,bridge,design])register(api,models);

export const opening=readFileSync(new URL('../player/section9/opening.html',import.meta.url),'utf8');
export const styles=['classroom.css','desk.css','control.css','design.css'];
export const scripts=['viewer.js','lesson.js','desk.js','control.js','bridge.js','design.js'];
const notes={
  's9-u08--gates':'s9-u09',
  's9-u10--accumulate':'s9-u11',
  's9-u12--part3':'s9-u13'
};

export function demonstration(page,lab=''){
  const {id,lesson}=page;
  const d=api.pages.get(id);
  if(!d)throw Error('Missing Section 9 demonstration '+id);
  const labels=typeof d.labels==='function'?d.labels({}):d.labels;
  const summary=notes[id]||id.split('--')[0];
  const labLink=lab?`<a class="labLink" href="#${lab}">Full lab ↗</a>`:'';
  const body=`<div class="overline">${String(lesson).padStart(3,'0')}<span class="step"></span><div class="quick">${labLink}<a href="#${summary}--summary">Notes</a></div></div>
   <h1>${api.esc(d.title)}</h1><div class="scene">${d.render(labels.length-1,{})}</div>`;
  return {...page,kind:'walk',title:d.title,labels,body};
}

export const checkpoints={
  's9-u02--check':['Model a device hire','Can your two records lead to different hiring decisions? Name a circumstance your model deliberately ignores.'],
  's9-u13--check':['A positive integer with WHILE','Trace 0, −2, 4. Mark every prompt and read, including the one before the first test. How many results are printed?'],
  's9-u17--words':['Refine the donation count','Circle the boundary value. Which instruction runs four times, and which instruction belongs after all four readings?'],
  's9-u18--check':['Write the ticket algorithm','Test exact payment and a request for zero tickets. On each rejected path, cross out any inputs that must never be requested.'],
  's9-u20--check':['Design a parcel filter','Mark the two inclusive endpoints. Trace the accepted count and sum separately. In the empty case, can execution reach a division?']
};
export const conversions=[
  ['Trace 17 and 18. Does exactly one output run on each pass?','Age 18 gives Adult.'],
  ['Preserve the comparison as drawn. Which path includes Level = 20?','Level 20 gives No action.'],
  ['Distinguish the read and display from the assignment. Which symbols do they use?',''],
  ['Mark the initial counter value, the update and the return edge. Does the final output run just once?','']
];

export const responsibilities={headers:['Responsibility','Data used','Result'],rows:[
  ['ReadMass','Next reading','Mass in kg'],
  ['Accepts','Mass, lower and upper limits','BOOLEAN, true from 2 to 5 inclusive'],
  ['Accumulate','Accepted Mass, TotalMass, AcceptedCount','Updated sum and count'],
  ['Report','AcceptedCount and TotalMass','Count followed by the mean or the message']
]};
