'use strict';
const M=require('../PuddingShift/play/motor.js'),A=require('node:assert/strict');
const lab={width:1100,slabs:[['cake',0,450,1040]],start:[100,0],exit:[950,0],items:[['seal',700,400]],spikes:[]};
for (const hold of [1,5,12,30]) {
  const g=M.create(lab);let min=Infinity;
  for(let i=0;i<90;i++){
    const events=g.step(i<hold?6:2),p=g.snapshot().body;
    min=Math.min(min,p.y);
    if(events.includes('land:0')){
      const numbers=[450-min/8,i+1,p.x/8-100];
      A.deepEqual(numbers,({1:[31.25,22,87.75],5:[70.25,31,135],12:[119.25,43,198],30:[126.5,45,208.5]})[hold]);
      console.log('PASS hold',hold,'height / duration / range from rest',numbers.join(' / '));break;
    }
    A.ok(i<70);
  }
}
const shelf={...lab,slabs:[['cake',0,400,140],['crisp',142,408,140],['cake',142,419,140],['cake',700,400,350]],exit:[950,3]};
const g=M.create(shelf);
for(let t=0;t<30;t++){if(g.step(2).includes('edge'))break;}
A.deepEqual(g.step(10),['dive','crack:1','land:2']);
A.equal(g.snapshot().body.y,419*8);
console.log('PASS 22px dive breaks shell y=408 and lands on lower y=419 in one tick');
for(let delay=1;delay<=7;delay++){
  const p=M.create({...shelf,slabs:[shelf.slabs[0],shelf.slabs[3]],exit:[950,1]});
  for(let t=0;t<30;t++)if(p.step(2).includes('edge'))break;
  for(let t=1;t<delay;t++)p.step(2);
  A.equal(p.step(6).includes('grace'),delay<=6);
}
console.log('PASS ledge grace 1..6 allowed, tick 7 rejected');
