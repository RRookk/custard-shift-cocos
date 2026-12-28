'use strict';
const bank=require('../pantry/courses.js');
const W=require('./witness.json');
const A=require('node:assert/strict');
function perturb(create) {
  function play(level,commands) {
    const g=create(level);
    let tags=[];
    for(const m of commands){
      const out=g.step(m);
      if(out.includes('spike')||out.includes('syrup')||out.includes('finish')) {tags=out;break;}
    }
    const s=g.snapshot();
    return tags.includes('finish')?'finish-'+s.sweets:
      tags.includes('syrup')?'syrup':tags.includes('spike')?'spike':'unfinished';
  }
  const counts=[];
  for(let i=0;i<W.length;i++){
    const masks=W[i].input.flatMap(([len,mask])=>Array(len).fill(mask));
    const hold=masks.map(m=>m&~4),tap=hold.slice(),lag=masks.slice(),skip=masks.map(m=>m&~8);
    let last=-100;
    for(let t=0;t<masks.length;t++){
      const m=masks[t],prev=masks[t-1]||0;
      if((m&4)&&!(prev&4)){
        last=t;tap[t]|=4;
        let b=t;
        while(b<masks.length&&(masks[b]&4))b++;
        if(b<masks.length&&b-t>1){lag[t]&=~4;lag[b]|=4;}
      }
      if(t-last<30)hold[t]|=4;
    }
    counts.push([i+1,...[skip,tap,hold,lag,masks.map(()=>6)].map(a=>play(bank[i],a))]);
  }
  return counts;
}
module.exports=perturb;
if(require.main===module){
  const counts=perturb(require('../play/entry.js').create);
  console.log('id / omit dives / tap jump / hold 30 / jump +1 / constant right+jump');
  for(const row of counts)console.log(row.join(' '));
}
