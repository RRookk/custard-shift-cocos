/* Pâtisserie drawing kit. Units are logical pixels, not device pixels. */
(function(host){
  'use strict';
  const make=KitchenStudio.paint;
  const chocolate='#512c35',plum='#3d2836',light='#fff6d7',pi=Math.PI;
  function path(g,d,fill,edge,width=2) {
    const curve=typeof d==='string'?new Path2D(d):d;
    if(fill){g.fillStyle=fill;g.fill(curve);}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(curve);}
  }
  function box(g,x,y,w,h,r,ink,line,width=2) {
    const p=new Path2D();
    if(p.roundRect)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);
    path(g,p,ink,line,width);
  }
  function oval(g,x,y,rx,ry,ink,line,width=1.8,a=0) {
    if(rx<=0||ry<=0)return;
    const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,2*pi);path(g,p,ink,line,width);
  }
  const dot=(g,x,y,r,ink,edge,width)=>oval(g,x,y,r,r,ink,edge,width);
  function blend(g,x,y,X,Y,...colors) {
    const grad=g.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad;
  }
  function rod(g,x,y,u,v,ink,w=2) {
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=ink;g.stroke();
  }
  function star(g,x,y,r,fill,edge,w=2,n=5) {
    const p=new Path2D();
    for(let j=0;j<2*n;j++){
      const a=j*pi/n-pi/2,b=r*(j%2?.54:1);
      if(j)p.lineTo(x+Math.cos(a)*b,y+Math.sin(a)*b);
      else p.moveTo(x,y-b);
    }
    p.closePath();path(g,p,fill,edge,w);
  }
  function seed(number) {
    let value=number>>>0;
    return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};
  }
  function berry(g,x,y,k=1) {
    g.save();g.translate(x,y);g.scale(k,k);
    path(g,'M0 1Q-2 -9 6 -13',null,chocolate,2.6);
    path(g,'M3 -9Q7 -20 17 -14Q13 -5 3 -9Z','#58aa77',chocolate,1.5);
    dot(g,0,1,8.2,blend(g,-3,-6,2,8,'#ff8b62','#f13e53','#b02448'),chocolate,2);
    oval(g,-2.5,-2,2.2,1.55,'#ffe8c9',null,0,-.65);g.restore();
  }
  function flan(mode='idle',big=1) {
    return make(86*big,82*big,g=>{
      g.scale(big,big);g.translate(43,77);
      const leap=mode==='jump',fast=mode==='dive',running=mode==='runA'||mode==='runB',wink=mode==='blink',smile=mode==='happy';
      const leg=mode==='runA'?5:mode==='runB'?-5:0;
      if(running||leap||fast) {
        const knot=fast?-51:leap?-35:-24;
        path(g,'M-13 -24 Q-31 '+(knot+6)+' -39 '+knot+' L-33 '+(knot+7)+' L-38 '+(knot+12)+' Q-22 '+(knot+14)+' -13 -14Z','#f45858',chocolate,2.2);
        rod(g,-30,knot+5,-27,knot+11,'#ffc65b',2.5);
      }
      for(const k of [-1,1]){
        const a=k*(12+(running?Math.abs(leg):0)),b=leap?-10+k*3:fast?-9:-4+leg*k*.55;
        oval(g,a,b,7.8,4.6,'#703441',plum,2.1,k*.1+leg*.08);
        oval(g,a+2,b-1.2,3.1,1.4,'#c75a51');
      }
      const body='M-17 -33 Q-15 -41 0 -41 Q16 -41 18 -33 L24 -14 Q27 -4 16 -3 Q12 -1 6 -3 Q0 0 -7 -3 Q-13 0 -17 -4 Q-27 -5 -24 -15Z';
      path(g,body,blend(g,-22,-37,6,-1,'#fff19a','#ffd44c','#ffab39','#f28732'),plum,2.8);
      path(g,'M-16 -30 Q-20 -19 -20 -12 M-19 -8 L-18 -7',null,'#fff5ba',2.5);
      path(g,'M18 -26 Q21 -17 20 -12 Q19 -7 16 -7 M6 -11 Q7 -6 5 -5',null,'#df702e',2.6);
      const glaze='M-17 -33 Q-15 -43 2 -42 Q17 -41 18 -33 L19 -26 Q17 -22 13 -27 Q9 -23 6 -29 Q-1 -27 -7 -29 Q-10 -21 -14 -26 Q-19 -24 -17 -33Z';
      path(g,glaze,blend(g,0,-43,0,-24,'#ffbe55','#d26227','#a44026'),chocolate,1.9);
      oval(g,-1,-35,14,4.6,'#f49d35','#9f4324',1.3);
      path(g,'M-12 -37 Q-2 -41 8 -37',null,'#ffe191',1.8);
      path(g,'M-9 -37 Q-13 -42 -6 -45 Q-7 -49 -1 -51 Q5 -54 4 -57 Q14 -54 10 -47 Q17 -44 11 -38 Q5 -33 -9 -37Z',light,chocolate,1.9);
      path(g,'M-6 -45 Q6 -42 9 -47 M-8 -40 Q1 -37 5 -41',null,'#f6ca86',1.7);
      berry(g,-2,-53,.88);
      for(const k of [-1,1]) {
        const ex=2+9*k;
        oval(g,ex+k*4,-13.7,4.5,2.5,'#f38063');
        if(smile||wink)path(g,'M'+(ex-3)+' -19 q3 -4 6 0',null,plum,2.4);
        else {
          oval(g,ex,-18.5,2.75,4.5,plum);
          dot(g,ex+.8,-20.1,1.05,'#fff6d7');
        }
        if(fast)rod(g,ex-k*2,-23.4,ex+k*3,-25,plum,1.8);
      }
      if(leap||fast)oval(g,2,-12,2.2,2.65,plum);
      else path(g,'M-1 -13 Q2 -8 5 -13',null,plum,1.8);
      if(!fast){
        const y=leap||smile?-23:-12;
        oval(g,23,y,5.3,3.6,'#ffbc50',chocolate,1.8,leap||smile?-.8:.4);
        oval(g,-22,y+2,4.8,3.6,'#ffbc50',chocolate,1.8,.6);
      }
    });
  }
  function token(kind) {
    return make(62,64,g=>{
      g.translate(31,31);
      if(kind==='seal'){
        for(const sign of [-1,1]){
          g.save();g.scale(sign,1);
          path(g,'M0 5L13 4L18 25L10 21L6 28Z','#cf4650',chocolate,2.4);
          rod(g,8,10,12,20,'#fbaa5c',2.8);g.restore();
        }
        const rosette=new Path2D();
        for(let i=0;i<28;i++){
          const a=pi*i/14,s=i%2?20:23;
          rosette.lineTo(Math.cos(a)*s,Math.sin(a)*s-3);
        }
        rosette.closePath();path(g,rosette,'#ef8450',chocolate,2.4);
        dot(g,0,-3,17.7,blend(g,-10,-18,10,14,'#fff3ab','#ffcc45','#ef9534'),'#7c4031',1.8);
        dot(g,0,-3,14.7,null,'#fff3b3',1.5);
        path(g,'M-9 -4 Q-15 -14 -6 -13 Q0 -22 6 -13 Q15 -14 9 -4 L8 5 H-8Z',light,'#953b30',1.7);
        rod(g,-8,1,8,1,'#ab4438',1.4);
        star(g,19,-19,6.5,light,'#b87342',1,4);
      } else {
        for(const sign of [-1,1]){
          g.save();g.scale(sign,1);
          path(g,'M8 0L22 -10L21 -3L26 2L22 5L22 11Z','#72e8da','#2c3d50',2.3);
          rod(g,13,0,20,2,'#359ca4',1.65);g.restore();
        }
        dot(g,0,0,14.5,blend(g,-8,-12,10,13,'#fff0fd','#ff9dbc','#ef4e86','#a5246d'),'#543147',2.2);
        g.save();g.beginPath();g.arc(0,0,12.9,0,pi*2);g.clip();g.rotate(-.6);
        for(let i=-2;i<3;i++)rod(g,9*i,-14,9*i,14,'#ffe2da',3);g.restore();
        oval(g,-4.7,-7,5.2,2.25,'#fffdf2',null,0,-.44);
        star(g,16,-15,4.8,'#fff4bc','#965342',.9,4);
      }
    });
  }
  const icing=[
    ['#ffe6a1','#e39147','#fffcdd','#ba4a4b','#834327','#542e30'],
    ['#eca861','#bb6145','#f9d9a6','#7b4141','#743a43','#4d2d40'],
    ['#f5bfaf','#ce7181','#fff1d1','#ce4660','#835177','#422c49']
  ];
  function pedestal(skin,width,theme=0,belt=0) {
    const w=width,c=icing[theme];
    return make(w+12,78,(g)=>{
      g.translate(6,6);
      const random=seed(w*17+theme*29+skin.length);
      if(skin==='cake'){
        box(g,3,4,w-6,53,8,blend(g,0,0,0,54,c[0],c[1]),c[5],2.8);
        for(let t=0;t<Math.floor(w/3);t++){
          const x=8+random()*(w-16),y=15+random()*35;
          oval(g,x,y,1+random()*1.65,.75+random()*1.3,random()>.5?c[1]:c[0],null,0,.6);
        }
        box(g,2,28,w-4,10,4,c[3],c[5],1.6);
        box(g,4,28,w-8,5,2,c[2]);
        rod(g,10,52,w-10,52,c[4],2.3);
        const cap=new Path2D();
        cap.moveTo(4,.5);cap.lineTo(w-5,.5);cap.quadraticCurveTo(w,.5,w,6);
        cap.lineTo(w,13);cap.quadraticCurveTo(w,18,w-8,16);
        const n=Math.max(1,Math.round((w-16)/18)),d=(w-16)/n;
        for(let m=0;m<n;m++){
          const x=w-8-m*d;
          cap.bezierCurveTo(x-d*.35,12,x-d*.18,21+random()*6,x-d*.58,20);
          cap.quadraticCurveTo(x-d*.89,20,x-d,16);
        }
        cap.quadraticCurveTo(0,20,0,12);cap.lineTo(0,6);cap.quadraticCurveTo(0,.5,4,.5);
        path(g,cap,blend(g,0,0,0,22,'#bb6540','#773c32','#4b2931'),c[5],2.4);
        rod(g,8,4,w-8,4,'#efac66',2.3);
        for(let n=9;n<w-8;n+=16){
          const a=random()*pi;
          rod(g,n,9,n+Math.cos(a)*4,9+Math.sin(a)*3,['#fcada4','#ffe176','#92dbbc'][Math.floor(random()*3)],2.2);
        }
        return;
      }
      if(skin==='crisp'){
        box(g,0,0,w,23,5,blend(g,0,0,0,24,'#fff5ab','#ffb642','#e37024'),chocolate,2.4);
        for(let x=0;x<w-12;x+=30) {
          const h=x>0?x:4;
          path(g,'M'+h+' 1 l10 9 l-5 3 l6 9',null,'#93482f',1.8);
          path(g,'M'+(h+3)+' 1 l9 9 l-5 4 l6 7',null,light,1.5);
        }
        rod(g,4,4,w-4,4,'#fff6cd',2);
        for(let j=0;j<w/24;j++)dot(g,9+random()*(w-18),7+random()*11,1.4,'#fff7aa');
        box(g,w/2-14,-1,28,24,6,'#ffe297',chocolate,1.8);
        path(g,'M'+(w/2-2)+' 2l5 6l-7 5l6 7',null,'#8e3929',3);
        return;
      }
      if(skin==='foam'){
        box(g,3,9,w-6,32,11,'#e2637e',chocolate,2.5);
        const n=Math.max(2,Math.round((w-8)/23));
        for(let j=0;j<n;j++) {
          const x=4+(w-8)*(j+.5)/n;
          oval(g,x,12,(w-8)/n*.68,12.2,'#fff2dc','#ab4863',2);
          path(g,'M'+(x-7)+' 14q7 6 13 0',null,'#f4aaaf',2.4);
        }
        rod(g,7,2,w-7,2,'#fffbee',3.2);
        box(g,5,27,w-10,13,5,'#fb8d9e',chocolate,2);
        for(let x=16;x<w-7;x+=18)dot(g,x,33,3.4,'#ffded0');
        box(g,w/2-20,-2,40,36,9,'#ce4971',chocolate,2.5);
        for(let a=0;a<2;a++)path(g,'M'+(w/2-10)+' '+(15+a*10)+' l10 -8 l10 8',null,light,3.5);
        return;
      }
      const isBelt=skin==='belt';
      const rim=isBelt?'#224951':'#593342';
      box(g,2,6,w-4,35,13,isBelt?'#447d80':'#bc6640',rim,2.8);
      box(g,0,0,w,16,6,isBelt?'#6fc8b8':'#ffba68',rim,2.5);
      rod(g,6,4,w-6,4,isBelt?'#c8f5d1':'#fff3bb',2);
      if(isBelt){
        for(let x=13;x<w-8;x+=16)rod(g,x,5,x-5*Math.sign(belt),14,'#347074',2);
      } else {
        for(let x=12;x<w-8;x+=23)dot(g,x,9,2.2,'#a35b39');
        const k=Math.floor(w/2);
        path(g,'M'+(k-11)+' 30h22m-16 -5l-5 5l5 5m12 -10l5 5l-5 5',null,light,2.7);
      }
      for(const x of [16,w-16]){
        dot(g,x,27,10,rim);dot(g,x,27,7,'#ffe4a2');dot(g,x,27,3,rim);
      }
    });
  }
  function crystals(w,h,inverted) {
    return make(w+12,h+17,g=>{
      g.translate(6,inverted?h+6:6);if(inverted)g.scale(1,-1);
      const count=Math.max(2,Math.round(w/17)),unit=w/count;
      for(let i=0;i<count;i++){
        g.save();g.translate(i*unit+unit/2,0);
        const p='M0 0 L'+(unit*.57)+' '+h+' H'+(-unit*.57)+' Z';
        path(g,p,blend(g,-unit/2,0,unit/2,h,'#ffa9ac','#f25059','#b5254b'),plum,2);
        g.save();g.clip(new Path2D(p));
        for(let j=5;j<h;j+=11)rod(g,-unit*.55,j+7,unit*.55,j,'#ffebce',3.5);
        g.restore();g.restore();
      }
      box(g,-2,h-3,w+4,8,3,'#712c48',plum,2);
      for(let i=5;i<w;i+=12)dot(g,i,h+1,1.65,'#ffd173');
    });
  }
  host.Confection=Object.freeze({chocolate,plum,light,path,box,oval,dot,blend,rod,star,berry,seed,
    flan,token,pedestal,crystals});
})(window);
