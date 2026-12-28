/* Ingredient catalogue. Geometry inspection only. */
(function(){
  'use strict';
  const S=KitchenStudio,A=Confection,list=BakingCourses,el=x=>document.getElementById(x);
  let world,level=0,scroll=0,needle;
  function shift(n){
    scroll=Math.max(0,Math.min(list[level].width-S.W,scroll+n));
    world.setPositionX(-scroll*S.scale);
    el('meter').textContent=cc.ENGINE_VERSION+'　·　横向起点 '+scroll;
  }
  function browse(which) {
    level=(which+list.length)%list.length;scroll=0;
    const raw=list[level];
    el('batch').textContent=String(level+1).padStart(2,'0')+'　'+raw.name;
    world.removeAllChildren(true);
    for(let offset=0;offset<raw.width;offset+=960) {
      const sheet=S.paint(S.W,S.H,g=>{
        A.box(g,0,0,S.W,S.H,0,'#1d424a');
        for(let i=0;i<=S.W;i+=40)A.rod(g,i,0,i,S.H,i%160?'#25525a':'#386469',1.5);
        for(let i=0;i<S.H;i+=40)A.rod(g,0,i,S.W,i,'#25525a',1.5);
        g.fillStyle='#b3d2ca';g.font='14px monospace';
        for(let x=0;x<S.W;x+=160)g.fillText((x+offset)+' px',x+8,22);
        A.box(g,0,520,S.W,20,0,'#a63562');
      });
      S.sprite(world,sheet,offset,0,0,'ruler',0,0);
    }
    raw.slabs.forEach(([kind,x,y,w,a,b],i)=>{
      if(kind==='lift'){
        const track=S.paint(Math.abs(a)+12,Math.abs(b)+12,(g,c,h)=>{
          A.rod(g,6,6,c-6,h-6,'#f6d88d',3);
          A.dot(g,6,6,5,'#f6d88d');A.dot(g,c-6,h-6,5,'#f6d88d');
        });
        S.sprite(world,track,x+w/2+a*.5,y+b*.5,1,'track-'+i);
      }
      S.sprite(world,A.pedestal(kind,w,Math.floor(level/4),a),x-6,y-6,2,'stock-'+i,0,0);
      const label=S.paint(88,24,g=>{
        A.box(g,0,0,88,24,6,'#402733');g.font='bold 13px monospace';g.fillStyle='#ffe7b7';
        g.textAlign='center';g.fillText(i+' '+kind,44,16);
      });
      S.sprite(world,label,x+w/2,y+47,3,'label-'+i);
    });
    raw.spikes.forEach(([x,y,w,h,pose])=>S.sprite(world,A.crystals(w,h,pose==='down'),x-6,y-6,5,'sugar',0,0));
    raw.items.forEach(([kind,x,y])=>S.sprite(world,A.token(kind),x,y,5,'sample-'+kind));
    S.sprite(world,A.flan(),raw.start[0],raw.slabs[raw.start[1]][2],6,'actor',.5,.94);
    needle=S.sprite(world,S.paint(40,40,g=>{
      A.rod(g,2,20,38,20,'#fff',2);A.rod(g,20,2,20,38,'#fff',2);
      A.dot(g,20,20,10,null,'#fda856',2);
    }),0,0,9,'needle');
    needle.setVisible(false);shift(0);
  }
  S.build({
    start(scene) {
      world=S.folder(scene.layer,'survey',0);
      el('previous').onclick=()=>browse(level-1);
      el('next').onclick=()=>browse(level+1);
      el('left').onclick=()=>shift(-480);el('right').onclick=()=>shift(480);
      browse(0);
    },
    frame(){},
    routeKey:k=>k>=37&&k<=40,
    key(k,down) {
      if(!down)return;
      if(k===37||k===39)shift(k===37?-320:320);
      if(k===38||k===40)browse(level+(k===38?-1:1));
    },
    touch(p,down){
      if(!down)return;
      const x=Math.round(p.x+scroll),y=Math.round(p.y);
      needle.setVisible(true);S.locate(needle,x,y);
      el('meter').textContent='横向 '+x+' px　纵向 '+y+' px';
    }
  });
})();
