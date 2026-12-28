/* Rebuild a legal recovery route on every flagged course.
   Use a canonical prefix until a pickup or a broken shell. Try holding a
   direction into a hazard, wait, then solve from the actual checkpoint. */
'use strict';
const fs=require('node:fs'),P=require('node:path'),A=require('node:assert/strict');
const {create}=require('../play/entry.js');
const {material,seek,rows,encode}=require('./routes.cjs');
const crypto=require('node:crypto');
const results=[];
for(const [i,row] of rows.entries()){
  const {level}=material(row);
  if(!level.save)continue;
  const initial=create(level),sol=seek(row);
  A.ok(!sol.error);
  const choices=[];
  let safe;
  for(const m of sol.masks){
    const tags=initial.step(m);
    if(tags.includes('check'))safe=initial.snapshot();
    if(safe&&tags.some(tag=>/^(check|pick|crack|spring)/.test(tag))){
      const s=initial.snapshot();
      choices.push({time:s.time,changes:(s.bag!==safe.bag?2:0)+(s.broken!==safe.broken?1:0)});
    }
  }
  A.ok(safe.checkpoint);
  const done=sol.moves.filter(move=>move.phase<=safe.phase).length;
  A.ok(done>0);
  choices.sort((a,b)=>b.changes-a.changes||b.time-a.time);
  let prefix,g;
  outer:for(const branch of choices)for(const held of [2,1,10,9]){
    const run=create(level),tape=sol.masks.slice(0,branch.time);
    for(const m of tape)run.step(m);
    for(let t=0;t<180;t++){
      tape.push(held);
      const events=run.step(held);
      if(events.includes('finish'))break;
      if(events.includes('spike')||events.includes('syrup')){g=run;prefix=tape;break outer;}
    }
  }
  A.ok(g);
  const accident=g.snapshot();
  A.equal(accident.freeze,24);
  for(let t=0;t<24;t++){
    prefix.push(0);
    A.deepEqual(g.step(0),t===23?['respawn']:[]);
  }
  const back=g.snapshot();
  A.equal(back.time,accident.time+24);A.equal(back.deaths,1);
  A.deepEqual([back.phase,back.bag,back.broken],[safe.phase,safe.bag,safe.broken]);
  A.equal(back.body.x,8*level.save[0]);A.equal(back.body.floor,level.save[1]);
  A.equal(back.body.vx,0);A.equal(back.body.vy,0);
  const again=seek(row,prefix,done);
  A.ok(!again.error,JSON.stringify(again.error));A.deepEqual(again.missed,[]);
  const restored=create(level),events=[],counts={};
  const h=crypto.createHash('sha256');
  for(const mask of again.masks){
    const tags=restored.step(mask);
    const state=restored.snapshot(),body=state.body;
    if(tags.length)events.push([state.time,...tags]);
    for(const tag of tags) {
      const k=tag.split(':')[0];
      counts[k]=(counts[k]||0)+1;
    }
    h.update([mask,body.x,body.y,body.vx,body.vy,body.floor,state.phase,state.time,state.bag,state.broken,
      state.deaths,state.freeze,Number(!!state.checkpoint),Number(state.finished)].join(',')+'\n');
  }
  const final=restored.snapshot();
  A.ok(final.finished&&final.ready&&final.sweets===3&&final.deaths===1);
  results.push({id:i+1,name:level.name,frames:final.time,counts,input:encode(again.masks),events,traceSHA256:h.digest('hex')});
  console.log('PASS',i+1,'flag at',safe.time,'loss at',accident.time,'return at',back.time,
    'finish at',final.time,'bag restored',accident.bag,'to',back.bag,'shells',accident.broken,'to',back.broken);
}
A.equal(results.length,9);
const dest=P.join(__dirname,'recovery.json');
const expected=JSON.stringify(results,null,2)+'\n';
if(process.argv.includes('--materialize')&&!fs.existsSync(dest))fs.writeFileSync(dest,expected);
A.equal(fs.readFileSync(dest,'utf8').replace(/\r/g,''),expected);
console.log('PASS',results.length,'checkpoint routes, frames',results.reduce((total,r)=>total+r.frames,0));
