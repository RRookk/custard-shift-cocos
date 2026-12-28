/* Scene graph. Every slab, pickup, condition marker and costume is a Cocos sprite.
   Contacts and views share the same tray position function. */
(function(host){
  'use strict';
  const A=Confection,K=KitchenStudio,M=Custard;
  const {box,oval,dot,path,star,rod,blend,seed,plum,chocolate,light}=A;
  const {paint,texture,sprite,folder,locate}=K,pi=Math.PI;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function packer(open) {
    return paint(146,157,g=>{
      g.translate(73,147);
      const mint=open?'#4fd4a5':'#c65a54',wood='#7d3e38';
      box(g,-54,-98,108,99,13,'#be7449',plum,3.2);
      box(g,-46,-89,92,84,10,'#f7c879',plum,2.5);
      box(g,-36,-83,72,82,10,open?'#1d6156':wood,plum,3);
      for(let n=0;n<(open?1:6);n++){
        const y=-77+n*12;
        box(g,-34,y,68,12,4,'#916357',plum,2);
        rod(g,-30,y+2,30,y+2,'#ce9272',2);
      }
      if(open) {
        box(g,-23,-61,46,60,6,blend(g,0,-58,0,-2,'#367b67','#9fe08e'));
        path(g,'M-13 -33 L-3 -23 L16 -44',null,light,5);
      } else {
        path(g,'M-10 -40 V-53 Q-10 -65 0 -65Q10 -65 10 -53V-39',null,'#fbd176',5);
        box(g,-16,-47,32,25,6,'#f4b447',plum,2.2);
        dot(g,0,-37,4,plum);rod(g,0,-37,0,-31,plum,2.7);
      }
      box(g,-62,-117,124,31,10,mint,plum,3.4);
      box(g,-57,-112,114,21,6,null,'#ffe6b4',1.5);
      g.fillStyle=light;g.textAlign='center';g.font='bold 16px "Microsoft YaHei",sans-serif';
      g.fillText(open?'可以装盒':'装 盒 机',0,-96);
      for(const dir of [-1,1]){
        dot(g,dir*46,-101,3.2,light);
        path(g,'M0 -115 Q'+(dir*27)+' -151 '+(dir*36)+' -134 Q'+(dir*44)+' -119 0 -115Z','#fa6b62',plum,2.8);
      }
      dot(g,0,-122,8,'#ff8c67',plum,2.5);
      box(g,-59,-8,118,10,5,'#f9b154',plum,3);
    });
  }
  function pennant(hit){
    return paint(92,108,g=>{
      rod(g,30,13,30,102,plum,7);
      rod(g,30,13,30,102,'#ffc967',3.4);
      dot(g,30,11,7,'#f6b04d',plum,2.6);
      box(g,16,96,29,9,3,'#bd7549',plum,2);
      path(g,'M31 16 Q49 8 78 19 L68 34 L78 48 Q52 37 31 48Z',hit?'#47c49d':'#5487bc',plum,2.4);
      if(hit)path(g,'M42 29 l8 7 l12 -14',null,light,4);
      else {
        path(g,'M42 37 Q49 22 57 37 M49 26 V39',null,light,2.6);
        dot(g,49,21,3.2,light);
      }
    });
  }
  function jam(){
    return paint(970,48,g=>{
      const cap=new Path2D('M0 46 V16');
      for(let i=0;i<20;i++)cap.bezierCurveTo(i*48+10,3,i*48+37,34,i*48+48,16);
      cap.lineTo(970,16);cap.lineTo(970,47);cap.closePath();
      path(g,cap,blend(g,0,9,0,42,'#ffad69','#fa4b57','#bd2e57','#8d2648'),'#9e2a47',3.4);
      const rng=seed(775);
      for(let i=0;i<41;i++){
        const x=20+rng()*920,y=23+rng()*13;
        oval(g,x,y,2+rng()*6,2,'#ffc684');
      }
    });
  }
  function rail(s){
    const width=Math.abs(s.dx)/8+23,height=Math.abs(s.dy)/8+23;
    return paint(width,height,(g,w,h)=>{
      const x=w-11,y=h-11;
      rod(g,11,11,x,y,plum,10);rod(g,11,11,x,y,'#bb7653',6);
      g.setLineDash([4,6]);rod(g,11,11,x,y,'#ffecb6',2);g.setLineDash([]);
      for(const [cx,cy] of [[11,11],[x,y]]){
        dot(g,cx,cy,9,'#ffce79',plum,2);dot(g,cx,cy,4,plum);
      }
    });
  }
  function confetti(color,Style){
    return paint(22,22,g=>{
      if(Style)star(g,11,11,9.5,color,'#9b5036',1.5,4);
      else box(g,4,7,14,8,4,color,plum,1.2);
    });
  }
  function create(layer,course,book,span) {
    layer.removeAllChildren(true);
    const parallax=ShiftScenery.layer(layer,book);
    const world=folder(layer,'course',1);
    const racks=folder(world,'hardware',0),tops=folder(world,'platforms',1);
    const parts=folder(world,'order',2),cast=folder(world,'pudding',3),dust=folder(world,'effects',4);
    const syrup=folder(layer,'syrup',6);
    const rng=seed(5093);
    const snack=texture(A.token('sweet')),seal=texture(A.token('seal'));
    const marks=course.items.map(item=>{
      const n=sprite(parts,item.type==='seal'?seal:snack,item.x/8,item.y/8,1,item.type+'-'+item.i);
      const size=item.type==='seal'?1.1:.76;
      n.setScale(size);
      return n;
    });
    const gears=course.slabs.map(s=>{
      if(s.period) {
        const x=(s.x+s.w/2+s.dx/2)/8,y=(s.y+s.dy/2)/8;
        sprite(racks,rail(s),x,y,0,'rail-'+s.i);
      }
      const piece=sprite(tops,A.pedestal(s.type,s.w/8,book,s.belt),0,0,1,s.type+'-'+s.i,0,0);
      const flags=[];
      if(s.belt){
        const arrow=texture(paint(23,17,g=>path(g,'M6 2L15 8.5 L6 15',null,'#fff2b0',3.8)));
        for(let i=0;i<Math.floor((s.w/8-52)/28);i++) {
          const f=sprite(tops,arrow,s.x/8+25+i*28,s.y/8+27,2,'belt-direction');
          if(s.belt<0)f.setRotation(180);
          flags.push(f);
        }
      }
      return {piece,flags,rest:0};
    });
    course.spikes.forEach((h,i)=>{
      const x=h.x/8,y=h.y/8,w=h.w/8,z=h.h/8;
      if(h.hang){
        const cable=paint(w,y+15,(g,a,b)=>{
          for(const u of [9,w-9]){
            rod(g,u,0,u,b,plum,4);rod(g,u,0,u,b,'#da9863',1.6);
          }
          box(g,3,b-34,w-6,23,6,'#dc6958',plum,2.5);
          path(g,'M'+(w/2-10)+' '+(b-29)+' l10 10 l10 -10',null,light,3);
        });
        sprite(racks,cable,x,y-(y+15)+6,1,'crystal-warning',0,0);
      }
      sprite(tops,A.crystals(w,z,h.hang),x-6,y-6,3,'crystals-'+i,0,0);
    });
    const gate=[false,true].map(open=>sprite(racks,packer(open),course.exit.x/8,course.exit.y/8,3,'packer-'+open,.5,147/157));
    const check=course.save?[false,true].map(on=>sprite(racks,pennant(on),course.save.x/8,course.save.y/8,3,'save-'+on,30/92,103/108)):[];
    const actor={};
    for(const name of ['idle','blink','runA','runB','jump','dive','happy']){
      actor[name]=sprite(cast,A.flan(name),0,0,4,'flan-'+name,.5,77/82);
      actor[name].setVisible(false);
    }
    const border=sprite(cast,paint(36,44,g=>box(g,4,4,28,36,0,'rgba(169,255,211,.1)','#26fee7',1.6)),0,0,6,'hitbox',.5,40/44);
    const shadow=sprite(cast,paint(48,12,g=>oval(g,24,6,22,4,'rgba(61,35,43,.39)')),0,0,0,'contact-shadow');
    const lines=sprite(cast,paint(46,72,g=>{
      for(const [x,l]of [[3,49],[42,64],[10,32],[34,38]])rod(g,x,64-l,x,64,'#fff6ca',2.5);
    }),0,0,1,'dive-trail');
    const syrupPattern=texture(jam());
    const strips=[0,1].map(i=>sprite(syrup,syrupPattern,960*i,504,1,'boiling-pan',0,0));
    const drop=texture(paint(20,20,g=>{dot(g,10,10,7,'#f45d62','#a82c48',1.8);dot(g,8,7,2,'#ffd886');}));
    const bubbles=Array.from({length:15},(_,i)=>({
      node:sprite(syrup,drop,0,0,0,'bubble'),x:rng()*960,lag:rng(),speed:.49+rng()*.6,size:.3+rng()*.48
    }));
    let motes=[],age=0,camera=0,squash=0,force=true,previous='',flash=0;
    const chips=['#ffed94','#ff7994','#8ce1c1','#fff6d9'].map((c,i)=>texture(confetti(c,i%2)));
    function spray(x,y,num) {
      for(let k=0;k<num;k++) {
        const a=pi*(1+rng()),v=60+rng()*154,life=.26+rng()*.35;
        const node=sprite(dust,chips[k%4],x,y,1,'crumb');
        motes.push({node,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life,t:0});
      }
    }
    function effect(ev,s) {
      const [kind,id]=ev.split(':'),x=s.body.x/8,y=s.body.y/8;
      if(kind==='crack'){spray(x,y,13);flash=.075;}
      if(kind==='spring'){gears[+id].rest=.25;spray(x,y,14);squash=.13;}
      if(kind==='land'){squash=.12;spray(x,y,3);}
      if(kind==='pick'){
        const k=course.items[+id];spray(k.x/8,k.y/8,k.type==='seal'?16:7);
      }
      if(kind==='spike'||kind==='syrup'){spray(x,y-22,16);flash=.15;}
      if(kind==='respawn')force=true;
      if(kind==='check'||kind==='finish')spray(x,y-24,22);
    }
    function draw(state,dt,analysis=false) {
      const p=state.body,x=p.x/8,y=p.y/8;
      age+=dt;flash=Math.max(0,flash-dt);
      const aim=clamp(x-span*.336+Math.max(0,p.vx/8)*6,0,Math.max(0,course.w/8-span));
      if(force||analysis||Math.abs(aim-camera)>span*.5)camera=aim;
      else camera+=(aim-camera)*(1-Math.exp(-dt*11.5));
      const left=Math.round(camera*4)/4;
      force=false;
      parallax(left);
      world.setPositionX(-left*K.scale);
      for(const s of course.slabs) {
        const slot=gears[s.i],loc=M.surface(s,state.phase);
        const sx=loc.x/8,sy=loc.y/8;
        const visible=!(state.broken&(1<<s.i))&&sx+s.w/8>=left-12&&sx<=left+span+12;
        slot.piece.setVisible(visible);
        if(visible){
          locate(slot.piece,sx-6,sy-6);
          if(slot.rest>0){
            slot.rest=Math.max(0,slot.rest-dt);
            slot.piece.setScale(1,1-.24*Math.sin(pi*slot.rest/.25));
          }
        }
        const distance=s.w/8-56;
        slot.flags.forEach((n,i)=>{
          const fraction=(((i/slot.flags.length)*distance+state.phase*s.belt/8)%distance+distance)%distance;
          n.setVisible(visible);locate(n,sx+28+fraction,sy+27);
        });
      }
      marks.forEach((node,i)=>{
        const item=course.items[i],px=item.x/8,py=item.y/8;
        const live=!(state.bag&(1<<i))&&px>=left-40&&px<left+span+40;
        node.setVisible(live);
        if(live){
          locate(node,px,py+Math.sin(age*3.5+i*1.45)*3);
          node.setRotation(7*Math.sin(age*2+i));
        }
      });
      gate.forEach((n,i)=>n.setVisible(Number(state.ready)===i));
      check.forEach((n,i)=>n.setVisible(Number(!!state.checkpoint)===i));
      const airborne=p.floor<0;
      const costume=state.finished?'happy':p.diving?'dive':airborne?'jump':
        Math.abs(p.vx)>4?(Math.floor(state.phase/6)%2?'runA':'runB'):(age%3.2>3.09?'blink':'idle');
      if(previous && previous!==costume)actor[previous].setVisible(false);
      previous=costume;
      const body=actor[costume];
      squash=Math.max(0,squash-dt);
      const press=squash>0?.26*Math.sin(pi*squash/.14):0;
      const squashIdle=airborne?0:.024*Math.sin(age*5);
      const slip=airborne?Math.abs(p.vy)/176*.12:0;
      const base=.84;
      body.setVisible(!state.freeze);
      body.setScale(p.face*(base+press*.6-slip+squashIdle),base-press+slip-squashIdle);
      body.setRotation(p.diving?0:p.vx*.102);
      locate(body,x,y+(costume==='runA'?-2:0));
      shadow.setVisible(!state.freeze&&!airborne);
      locate(shadow,x,y+.5);
      lines.setVisible(p.diving&&!state.freeze);locate(lines,x,y-58);
      border.setVisible(analysis);locate(border,x,y);
      const phase=(age*27+left*.55)%960;
      strips.forEach((n,i)=>locate(n,i*960-phase,504+Math.sin(age*3)*1.8));
      for(const v of bubbles) {
        const frac=(age*v.speed+v.lag)%1;
        const xx=((v.x-left*.76)%960+960)%960;
        locate(v.node,xx,525-18*Math.sin(pi*frac));v.node.setScale(v.size*Math.sin(pi*frac));
      }
      if(motes.length)motes=motes.filter(m=>{
        m.t+=dt;
        if(m.t>=m.life){m.node.removeFromParent(true);return false;}
        const age=m.t/m.life;
        locate(m.node,m.x+m.vx*m.t,m.y+m.vy*m.t+210*m.t*m.t);
        m.node.setScale(.72*(1-.6*age));m.node.setOpacity(Math.round(255*(1-age*age)));
        m.node.setRotation(age*345);return true;
      });
      return {left,span,flash};
    }
    function reset(){
      camera=0;force=true;squash=0;flash=0;
      dust.removeAllChildren(true);motes=[];
      for(const gear of gears){gear.rest=0;gear.piece.setScale(1);}
    }
    return {draw,effect,reset,resize:w=>{span=w;force=true;}};
  }
  host.PuddingView=Object.freeze({create});
})(window);
