/* Browser and judge enter the same motor. No timer or profile data leaves the device. */
(function(host){
  'use strict';
  const server=typeof module==='object'&&module.exports;
  const motor=server?require('./motor.js'):host.Custard;
  function record(store,n) {
    const key='pudding-shift.1';
    const normal=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
    if(!normal(n,1,96))throw Error('invalid course count');
    const valid=r=>!!r && normal(r.sweets,0,3)&&normal(r.ticks,1,36000000)&&normal(r.deaths,0,r.ticks);
    const clean=r=>({sweets:r.sweets,ticks:r.ticks,deaths:r.deaths});
    const wins=Array(n).fill(null);
    let selected=0,muted=false,writable=!!store,raw;
    if(store)try{raw=store.getItem(key);}catch(_){writable=false;}
    if(typeof raw==='string'&&raw.length<32768){
      try {
        const doc=JSON.parse(raw);
        if(doc&&doc.schema===1){
          if(normal(doc.selected,0,n-1))selected=doc.selected;
          if(typeof doc.muted==='boolean')muted=doc.muted;
          if(Array.isArray(doc.wins))for(let i=0;i<n;i++)if(valid(doc.wins[i]))wins[i]=clean(doc.wins[i]);
        }
      } catch(_){ /* Ignore a torn JSON write. */ }
    }
    function write(){
      if(!writable)return;
      try{store.setItem(key,JSON.stringify({schema:1,selected,muted,wins}));}
      catch(_){writable=false;}
    }
    function read(){return {selected,muted,writable,wins:wins.map(v=>v?clean(v):null)};}
    function select(i) {
      if(!normal(i,0,n-1))return false;
      selected=i;write();return true;
    }
    function mute(enabled) {
      if(typeof enabled!=='boolean')return false;
      muted=enabled;write();return true;
    }
    function settle(i,run) {
      if(!normal(i,0,n-1)||!valid(run))return false;
      const last=wins[i];
      const improve=!last||run.sweets>last.sweets||run.sweets===last.sweets&&
        (run.ticks<last.ticks||run.ticks===last.ticks&&run.deaths<last.deaths);
      if(improve){wins[i]=clean(run);write();}
      return improve;
    }
    return {read,select,mute,settle};
  }
  const api=Object.freeze({create:motor.create,record});
  if(server)module.exports=api;
  else host.PuddingGame=api;
})(typeof globalThis==='object'?globalThis:this);
