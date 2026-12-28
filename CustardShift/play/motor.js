/* Custard Shift | deterministic 60 Hz motor.
   World points use integer eighth-pixels, y down. The runner is anchored at the feet. */
(function(root,make){
  'use strict';
  const api=make();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.Custard=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const U=8,WIDTH=960,HEIGHT=540,BOIL=520*U;
  const F=Object.freeze({rate:60,unit:U,half:14*U,tall:36*U,gravity:4,jump:92,cut:38,
    spring:136,air:3,accel:7,brake:6,airBrake:2,speed:42,maxFall:136,slam:176,
    grace:6,buffer:7,wait:24,boil:BOIL});
  const keys=Object.freeze({left:1,right:2,jump:4,dive:8});
  const bounded=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const array=(a,n)=>Array.isArray(a)&&a.length===n&&Object.keys(a).length===n;
  const requireField=(ok,text)=>{if(!ok)throw new Error('course: '+text);};
  const clamp=(x,a,b)=>x<a?a:x>b?b:x;
  const approach=(v,target,amount)=>v<target?Math.min(target,v+amount):Math.max(target,v-amount);
  const bitCount=n=>{let a=0;for(;n;n&=n-1)a++;return a;};
  function compile(raw){
    requireField(raw && typeof raw==='object' && bounded(raw.width,700,5400),'width');
    const W=raw.width;
    requireField(Array.isArray(raw.slabs)&&bounded(raw.slabs.length,1,29),'slab count');
    const slabs=raw.slabs.map((row,i)=>{
      requireField(Array.isArray(row),'slab');
      const [type,x,y,w,a=0,b=0,period=0,offset=0]=row;
      requireField(['cake','foam','crisp','belt','lift'].includes(type),'material');
      requireField(array(row,type==='lift'?8:type==='belt'?5:4),'slab format');
      requireField(bounded(x,0,W)&&bounded(y,65,500)&&bounded(w,24,W)&&x+w<=W,'bounds');
      if(type==='belt') requireField(bounded(a,-24,24)&&a!==0,'belt velocity');
      if(type==='lift') {
        requireField(bounded(a,-240,240)&&bounded(b,-150,150)&&(a!==0)!==(b!==0),'rail axis');
        requireField(bounded(period,60,480)&&period%2===0&&bounded(offset,0,period-1),'period');
        requireField(x+a>=0&&x+a+w<=W&&y+b>=65&&y+b<=500,'rail bounds');
        requireField(Math.max(Math.abs(a),Math.abs(b))*2/period<=4,'rail too fast');
      }
      return Object.freeze({i,type,x:x*U,y:y*U,w:w*U,belt:type==='belt'?a:0,
        dx:type==='lift'?a*U:0,dy:type==='lift'?b*U:0,period,offset});
    });
    for(let i=0;i<slabs.length;i++){
      const s=slabs[i];
      requireField(!!s,'missing slab');
      for(let j=0;j<i;j++) {
        const t=slabs[j];
        requireField(s.period||t.period||s.y!==t.y||s.x>=t.x+t.w||t.x>=s.x+s.w,'coplanar overlap');
      }
    }
    function stop(raw,name) {
      requireField(array(raw,2)&&bounded(raw[1],0,slabs.length-1),name+' support');
      const s=slabs[raw[1]];
      requireField(s.type==='cake' && bounded(raw[0],s.x/U+14,(s.x+s.w)/U-14),name+' safety');
      return Object.freeze({x:raw[0]*U,y:s.y,floor:s.i});
    }
    const spawn=stop(raw.start,'start'),exit=stop(raw.exit,'exit');
    const save=raw.save===undefined?null:stop(raw.save,'checkpoint');
    requireField(exit.x>spawn.x+100*U && (!save||(save.x>spawn.x&&save.x<exit.x)),'progress');
    requireField(Array.isArray(raw.spikes)&&raw.spikes.length<=32,'spikes');
    const spikes=raw.spikes.map(box=>{
      requireField(array(box,4)||(array(box,5)&&box[4]==='down'),'spike format');
      const [x,y,w,h]=box;
      requireField(bounded(x,0,W)&&bounded(y,0,519)&&bounded(w,6,540)&&bounded(h,4,300)&&x+w<=W&&y+h<=520,'spike bounds');
      return Object.freeze({x:x*U,y:y*U,w:w*U,h:h*U,hang:box[4]==='down'});
    });
    for(const p of [spawn,save,exit]) if(p)for(const spike of spikes)
      requireField(p.x+F.half<=spike.x||p.x-F.half>=spike.x+spike.w||p.y<=spike.y||p.y-F.tall>=spike.y+spike.h,'unsafe marker');
    requireField(Array.isArray(raw.items)&&bounded(raw.items.length,1,15),'pickups');
    const unique=new Set();let required=0,fruit=0;
    const items=raw.items.map((item,i)=>{
      requireField(array(item,3)&&['seal','sweet'].includes(item[0]),'pickup format');
      const [type,x,y]=item;
      requireField(bounded(x,12,W-12)&&bounded(y,16,506),'pickup outside playfield');
      requireField(!unique.has(x+','+y),'duplicate pickup');unique.add(x+','+y);
      if(type==='seal')required|=1<<i;else fruit|=1<<i;
      return Object.freeze({type,x:x*U,y:y*U,i});
    });
    requireField(required!==0,'at least one seal');
    return Object.freeze({w:W*U,slabs:Object.freeze(slabs),spawn,exit,save,
      spikes:Object.freeze(spikes),items:Object.freeze(items),required,fruit});
  }
  function surface(s,tick) {
    if (!s.period) return {x:s.x,y:s.y};
    const m=(tick+s.offset)%s.period,j=Math.min(m,s.period-m);
    return {x:s.x+Math.round(2*j*s.dx/s.period),y:s.y+Math.round(2*j*s.dy/s.period)};
  }
  // Strict swept point / open rectangle, for the foot point against shapes
  // expanded by the body. A pure tangent has no area of overlap.
  function crosses(x,y,X,Y,l,t,r,b) {
    const vx=X-x,vy=Y-y;
    let lo=0,hi=1;
    if(!vx){if(x<=l||x>=r)return false;}
    else {
      const u=(l-x)/vx,v=(r-x)/vx;
      lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
    }
    if(!vy){if(y<=t||y>=b)return false;}
    else {
      const u=(t-y)/vy,v=(b-y)/vy;
      lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
    }
    return lo<hi;
  }
  // Each candidate is at a rational fraction of one tick. Sort the fractions
  // using integer cross products, including moving tops. Breaking a shell
  // leaves all later contacts in the list for this very same tick.
  function contacts(course,phase,x,y,X,Y,broken) {
    const list=[];
    for(const s of course.slabs) {
      if(broken&(1<<s.i))continue;
      const prev=surface(s,phase),next=surface(s,phase+1),d=Y-y-next.y+prev.y,h=prev.y-y;
      if(d<=0||h<0||h>d)continue;
      const along=(x-prev.x)*d+(X-x-next.x+prev.x)*h;
      if(along<=-F.half*d||along>=(s.w+F.half)*d)continue;
      list.push({s,h,d,y:next.y});
    }
    list.sort((a,b)=>a.h*b.d-b.h*a.d||a.s.i-b.s.i);
    return list;
  }
  function runner(start) {
    return {x:start.x,y:start.y,vx:0,vy:0,floor:start.floor,grace:F.grace,buffer:0,face:1,rising:false,diving:false};
  }
  function fresh(course) {
    return {body:runner(course.spawn),phase:0,time:0,deaths:0,bag:0,broken:0,gate:false,
      freeze:0,checkpoint:null,paused:false,finished:false,held:0,events:[]};
  }
  function advance(course,state,mask) {
    if(!bounded(mask,0,15))throw new RangeError('input mask 0..15');
    const s=state;
    const events=s.events=[];
    if(s.finished||s.paused)return events;
    const edges=mask&~s.held;
    s.held=mask;s.time++;
    if(s.freeze>0) {
      if(--s.freeze===0) {
        const record=s.checkpoint;
        s.body=runner(record?course.save:course.spawn);
        s.phase=record?record.phase:0;
        s.bag=record?record.bag:0;
        s.broken=record?record.broken:0;
        s.gate=false;events.push('respawn');
      }
      return events;
    }
    const p=s.body,x=p.x,y=p.y;
    const steer=Number(!!(mask&2))-Number(!!(mask&1));
    const ground=p.floor>=0;
    if(steer)p.face=steer;
    p.vx=approach(p.vx,steer*F.speed,steer?(ground?F.accel:F.air):(ground?F.brake:F.airBrake));
    if(edges&4)p.buffer=F.buffer;
    if(ground)p.grace=F.grace;
    let jumped=false;
    if(p.buffer>0&&(ground||p.grace>0)&&!p.diving) {
      if(!ground)events.push('grace');
      if(!(edges&4))events.push('queued');
      events.push('jump');jumped=true;
      p.vy=-F.jump;p.floor=-1;p.buffer=0;p.grace=0;p.rising=true;
    }
    if((edges&8)&&!ground&&!jumped&&!p.diving) {
      p.diving=true;p.rising=false;p.buffer=p.grace=0;
      p.vy=F.slam;p.vx=Math.trunc(p.vx/2);events.push('dive');
    }
    if(p.rising&&!(mask&4)&&p.vy<0) {p.vy=Math.max(p.vy,-F.cut);p.rising=false;}
    if(p.buffer>0)p.buffer--;
    if(!ground&&p.grace>0)p.grace--;
    const minX=F.half,maxX=course.w-F.half;
    if(p.floor>=0) {
      const slab=course.slabs[p.floor];
      const a=surface(slab,s.phase),b=surface(slab,s.phase+1);
      p.x=clamp(x+p.vx+slab.belt+b.x-a.x,minX,maxX);
      p.y=b.y;p.vy=0;
      if(p.x+F.half<=b.x||p.x-F.half>=b.x+slab.w) {
        p.floor=-1;events.push('edge');
      }
    } else {
      p.vy=p.diving?F.slam:Math.min(p.vy+F.gravity,F.maxFall);
      if(p.vy>=0)p.rising=false;
      const X=clamp(x+p.vx,minX,maxX);
      let Y=y+p.vy;
      if(Y<F.tall) {Y=F.tall;p.vy=0;p.rising=false;}
      p.x=X;p.y=Y;
      for(const contact of contacts(course,s.phase,x,y,X,Y,s.broken)) {
        const slab=contact.s;
        if(p.diving&&slab.type==='crisp') {
          s.broken|=1<<slab.i;events.push('crack:'+slab.i);continue;
        }
        p.y=contact.y;
        if(p.diving&&slab.type==='foam') {
          p.vy=-F.spring;p.floor=-1;p.grace=0;p.buffer=0;
          events.push('spring:'+slab.i);
        } else {
          p.vy=0;p.floor=slab.i;p.grace=F.grace;
          events.push('land:'+slab.i);
        }
        p.diving=false;p.rising=false;break;
      }
    }
    if(p.x===minX||p.x===maxX)p.vx=0;
    s.phase++;
    const burned=course.spikes.some(h=>crosses(x,y,p.x,p.y,h.x-F.half,h.y,h.x+h.w+F.half,h.y+h.h+F.tall));
    if(burned||p.y>=BOIL){
      s.freeze=F.wait;s.deaths++;
      events.push(burned?'spike':'syrup');return events;
    }
    for(const item of course.items){
      if(s.bag&(1<<item.i))continue;
      const r=12*U;
      if(!crosses(x,y,p.x,p.y,item.x-r-F.half,item.y-r,item.x+r+F.half,item.y+r+F.tall))continue;
      s.bag|=1<<item.i;events.push('pick:'+item.i);
    }
    if(course.save && !s.checkpoint && p.floor===course.save.floor && Math.abs(p.x-course.save.x)<=28*U){
      s.checkpoint={phase:s.phase,bag:s.bag,broken:s.broken};
      events.push('check');
    }
    const gate=p.floor===course.exit.floor&&Math.abs(p.x-course.exit.x)<=30*U;
    if(gate && (s.bag&course.required)===course.required) {
      s.finished=true;events.push('finish');
    } else if(gate&&!s.gate)events.push('missing');
    s.gate=gate;
    return events;
  }
  function create(level) {
    const c=compile(level);
    let s=fresh(c);
    function snapshot(){
      return {...s,body:{...s.body},checkpoint:s.checkpoint?{...s.checkpoint}:null,
        seals:bitCount(s.bag&c.required),sweets:bitCount(s.bag&c.fruit),
        ready:(s.bag&c.required)===c.required,events:s.events.slice()};
    }
    function step(mask) {return advance(c,s,mask).slice();}
    function pause(value=true) {
      if(typeof value!=='boolean')throw Error('pause expects a boolean');
      s.paused=value;
      if(value){s.held=0;s.body.buffer=0;s.events=[];}
    }
    function restart(){s=fresh(c);}
    return {course:c,step,snapshot,pause,restart};
  }
  return Object.freeze({keys,F,WIDTH,HEIGHT,compile,surface,contacts,create});
});
