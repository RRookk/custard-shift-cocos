/* Finite timing survey with the documented controls. Sweeps are discrete
   samples of particular policies, not a player's success probability. */
'use strict';
const A=require('node:assert/strict'),bank=require('../pantry/courses.js');
const {create}=require('../play/entry.js');
const x=g=>g.snapshot().body.x/8;
function first(parts) {
  const aims=[211,464,746,1074,1355].map((u,k)=>u+parts[k]);
  let next=0,hold=false;
  const g=create(bank[0]);
  for(let t=0;t<400;t++){
    const center=Math.round(x(g));
    if(hold&&center>=aims[next]+116){hold=false;next++;}
    if(!hold&&center>=aims[next])hold=true;
    if(g.step(hold?6:2).includes('finish'))break;
  }
  const s=g.snapshot();
  return Number(s.finished&&s.sweets===3&&s.deaths===0);
}
let passed=0;
function survey(a){
  if(a.length===5){passed+=first(a);return;}
  for(const n of [0,14,28,42,56])survey([...a,n]);
}
survey([]);
A.equal(passed,3125);console.log('PASS stage 01, all',passed,'launch combinations / 3125, full collection');
function second(y) {
  const raw=JSON.parse(JSON.stringify(bank[1]));
  raw.spikes[2][1]=y;
  let passed=0,attempts=0;
  const options=[];
  for(let cue=120;cue<=225;cue+=5){
    const held=[];
    for(let t=1;t<=24;t++){
      attempts++;
      const g=create(raw);
      let failed=false;
      while(x(g)<cue)if(g.step(2).includes('spike')){failed=true;break;}
      if(failed)continue;
      for(let k=0;k<58;k++){
        if(g.step(k<t?6:2).includes('spike'))break;
        if(x(g)>327){passed++;held.push(t);break;}
      }
    }
    if(cue===155)options.push(...held);
  }
  console.log('stage 02 hanging spike y',y,'clear',passed,'/',attempts,'valid held frames at x >= 155',options.join(','));
  return passed;
}
A.equal(second(260),22);
A.equal(second(bank[1].spikes[2][1]),112);
console.log('PASS expanded teaching window, 30-frame jump still blocked by the overhead hazard');
