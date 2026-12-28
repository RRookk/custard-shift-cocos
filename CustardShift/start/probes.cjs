/* Public command-line probes. Uses only the documented game adapter and
   public fixtures. Copy first and run in an offline sandbox when assessing
   a third-party implementation. No state is written into a game. */
'use strict';
const A=require('node:assert/strict');
const P=require('node:path');
const {cases,boards}=require('../brief/presets.json');
const clone=doc=>JSON.parse(JSON.stringify(doc));

function frames(game,n,buttons) {
  const events=[];
  for(let i=0;i<n;i++) events.push(...game.step(buttons));
  return events;
}
function until(game,tag,buttons,limit=275){
  for(let i=0;i<limit;i++) {
    const out=game.step(buttons);
    if(out.includes(tag))return game.snapshot();
  }
  throw Error('Missing '+tag+' within '+limit+' frames.');
}
const body=game=>game.snapshot().body;
function score(api) {
  const make=(key,change={})=>api.create({...clone(boards[key]),...change});
  const checks={
    T01(){
      const g=make('flat');
      for(let t=1;t<=6;t++){g.step(2);A.equal(body(g).vx,7*t);}
      for(let t=1;t<=7;t++){g.step(3);A.equal(body(g).vx,42-6*t);}
      A.equal(body(g).x,100*8+147+126);
    },
    T02(){
      for(const [press,top,ticks,run] of [[1,31.25,22,87.75],[5,70.25,31,135],[12,119.25,43,198],[30,126.5,45,208.5]]) {
        const g=make('flat');let apex=450*8,jumps=0;
        for(let t=1;t<=ticks;t++) {
          const tags=g.step(t<=press?6:2);
          if(tags.includes('jump'))jumps++;
          apex=Math.min(apex,body(g).y);
          A.equal(body(g).floor,t===ticks?0:-1);
        }
        A.deepEqual([jumps,450-apex/8,body(g).x/8-100],[1,top,run]);
      }
      const g=make('flat');
      A.deepEqual(frames(g,104,4),['jump','land:0']);
      g.step(0);A.deepEqual(g.step(4),['jump']);
    },
    T03(){
      for(let gap=1;gap<=7;gap++){
        const g=make('edge');
        until(g,'edge',2);frames(g,gap-1,2);
        const out=g.step(6);
        A.equal(out.includes('grace'),gap<=6);
        A.equal(out.includes('jump'),gap<=6);
      }
    },
    T04(){
      for(const press of [39,40,41,45]){
        const g=make('flat');
        frames(g,30,4);frames(g,press-31,0);
        A.deepEqual(frames(g,46-press,4),['land:0']);
        A.deepEqual(g.step(4),press===39?[]:['queued','jump']);
      }
    },
    T05(){
      const g=make('flat');frames(g,20,4);
      const y=body(g).y;
      A.deepEqual(g.step(8),['dive']);
      A.deepEqual([body(g).vy,body(g).y-y,body(g).diving],[176,176,true]);
      g.step(0);A.equal(g.step(8).includes('dive'),false);
      until(g,'land:0',0,12);A.equal(body(g).diving,false);
      A.ok(g.step(4).includes('jump'));
    },
    T06(){
      const g=make('foam');
      until(g,'land:1',2);A.equal(body(g).floor,1);
      g.restart();until(g,'edge',2);
      A.deepEqual(frames(g,2,10),['dive','spring:1']);
      A.deepEqual([body(g).vy,body(g).floor,body(g).diving],[-136,-1,false]);
      let top=424*8;
      for(let i=0;i<36;i++){g.step(0);top=Math.min(body(g).y,top);}
      A.equal(424-top/8,280.5);
      A.ok(g.step(8).includes('dive'));
    },
    T07(){
      const g=make('shelf');
      until(g,'edge',2);
      A.deepEqual(g.step(10),['dive','crack:1','land:2']);
      A.deepEqual([body(g).y,g.snapshot().broken],[419*8,2]);
      g.restart();until(g,'land:1',2);
      A.deepEqual([body(g).y,g.snapshot().broken],[408*8,0]);
    },
    T08(){
      for(const x of [40,113,114,115]){
        const g=make('flat',{slabs:[boards.flat.slabs[0],['cake',x,360,210]]});
        A.deepEqual(frames(g,45,4),['jump',x<114?'land:1':'land:0']);
        A.equal(body(g).floor,x<114?1:0);
      }
    },
    T09(){
      for(const slab of [boards.carrier.slabs[1],['lift',142,475,330,0,-60,120,0]]){
        const g=make('carrier',{slabs:[boards.carrier.slabs[0],slab,boards.carrier.slabs[2]]});
        until(g,'land:1',2);frames(g,10,0);
        const base=g.snapshot();
        const pos=(tick,d)=>Math.round(8*d*Math.min(tick%120,120-tick%120)/60);
        for(let t=1;t<=120;t++){
          g.step(0);const p=body(g);
          A.equal(p.floor,1);
          A.equal(p.x-base.body.x,pos(base.phase+t,slab[4])-pos(base.phase,slab[4]));
          A.equal(p.y-base.body.y,pos(base.phase+t,slab[5])-pos(base.phase,slab[5]));
        }
        A.ok(g.step(4).includes('jump'));
        A.deepEqual([body(g).floor,body(g).x,body(g).y],[-1,base.body.x,base.body.y-88]);
      }
    },
    T10(){
      const g=make('belt');until(g,'land:1',2);frames(g,10,0);
      const x=body(g).x;
      frames(g,12,0);A.equal(body(g).vx,0);A.equal(body(g).x,x+12*16);
      frames(g,18,1);A.ok(body(g).x<x);
    },
    T11(){
      const g=make('flat');
      const all=frames(g,240,2);
      A.deepEqual(all,['pick:0','pick:1','finish']);
      const final=g.snapshot();A.ok(final.finished&&final.ready);
      A.deepEqual([final.sweets,final.seals],[1,1]);g.step(1);A.equal(g.snapshot().time,final.time);
      const miss=make('flat',{items:[['seal',650,40],['sweet',580,421]]});
      A.deepEqual(frames(miss,174,2),['pick:1','missing']);
      frames(miss,110,1);A.equal(miss.snapshot().sweets,1);
      A.deepEqual(frames(miss,111,2),['missing']);A.equal(miss.snapshot().finished,false);
    },
    T12(){
      const g=make('shelf');until(g,'edge',2);g.step(10);
      const live=until(g,'check',2);
      A.deepEqual(live.checkpoint,{phase:live.phase,bag:1,broken:2});
      const lost=until(g,'syrup',2);
      A.equal(lost.sweets,1);A.equal(lost.freeze,24);
      A.deepEqual(frames(g,23,0),[]);
      A.deepEqual(g.step(0),['respawn']);
      const back=g.snapshot();A.equal(back.deaths,1);A.equal(back.time,lost.time+24);
      A.deepEqual([back.phase,back.bag,back.broken,back.body.x,back.body.y],
        [live.phase,1,2,255*8,419*8]);
    },
    T13(){
      const g=make('flat',{spikes:[[200,422,24,28]]});
      const initial=g.snapshot();until(g,'spike',2);
      g.pause(true);const paused=g.snapshot();A.equal(paused.deaths,1);
      frames(g,45,6);A.deepEqual(g.snapshot(),paused);
      g.pause(false);A.deepEqual(frames(g,24,0),['respawn']);
      g.restart();A.deepEqual(g.snapshot(),initial);
    },
    T14(){
      for(const bad of [
        {width:400},{items:[]},{items:[['seal',20,600]]},{items:[['seal',22,30],['sweet',22,30]]},
        {slabs:[...boards.flat.slabs,['cake',60,450,125]]},
        {slabs:[...boards.flat.slabs,['lift',270,380,110,20,35,80,0]]},
        {slabs:[...boards.flat.slabs,['lift',270,380,110,20,0,81,0]]},
        {start:[1,0]},{exit:[5,99]},{spikes:[[93,420,40,30]]}
      ])A.throws(()=>make('flat',bad));
      const g=make('flat');
      const before=g.snapshot(),copy=g.snapshot();copy.body.x=77;copy.events.push('finish');
      for(const bad of [-1,16,1.5,false,null,'4']) A.throws(()=>g.step(bad));
      A.deepEqual(g.snapshot(),before);
    },
    T15(){
      let raw='{';
      const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
      const k=api.record(store,12),offer=(s,t,d)=>k.settle(2,{sweets:s,ticks:t,deaths:d});
      A.equal(k.read().selected,0);
      A.ok(k.select(2));A.ok(k.mute(true));
      A.ok(offer(1,400,0));A.ok(offer(2,500,1));A.ok(!offer(1,100,0));
      A.ok(offer(2,489,3));A.ok(offer(2,489,1));A.ok(!offer(2,489,2));
      A.ok(!offer(4,0,-4));A.ok(!k.select(-1));A.ok(!k.mute('off'));
      const saved=api.record(store,12).read();
      A.deepEqual(saved.wins[2],{sweets:2,ticks:489,deaths:1});A.equal(saved.muted,true);A.equal(saved.selected,2);
      saved.wins[2].ticks=1;A.equal(k.read().wins[2].ticks,489);
      for(const blocked of [null,{getItem(){throw Error();}},{getItem(){return '{';},setItem(){throw Error();}}]){
        const b=api.record(blocked,12);A.ok(b.select(11));
        A.ok(!b.read().writable);A.equal(b.read().selected,11);A.ok(b.mute(true));A.equal(b.read().muted,true);
      }
    }
  };
  return cases.map(({code,pts,title,needs})=>{
    const result={code,pts,title,needs,pass:false};
    try{checks[code]();result.pass=true;}
    catch(err){result.error=String(err.message).slice(0,400);}
    return result;
  });
}
module.exports=score;
if(require.main===module){
  const api=require(P.resolve(process.argv[2]||P.join(__dirname,'entry.js')));
  const rows=score(api);
  rows.forEach(r=>console.log(r.pass?'PASS':'FAIL',r.code,r.title,r.pass?'':r.error));
  console.log('PUBLIC',rows.filter(r=>r.pass).reduce((s,r)=>s+r.pts,0),'/54');
  if(rows.some(r=>!r.pass))process.exitCode=1;
}
