/* Pâtisserie neighbourhood, brasswork and counter. Each shift has its own sky. */
(function(host){
  'use strict';
  const S=KitchenStudio,A=Confection;
  const {box,oval,dot,path,blend,rod,star,seed}=A,pi=Math.PI;
  const worlds=[
    {name:'早班',wall:['#63aa9b','#b5dfcb','#7eb9b1'],sky:['#7fcbdc','#ffedbd','#f6c88d'],
      city:['#a4d5c3','#6cb7b2','#7ab4ac'],wood:'#577774',trim:'#714a4a',light:'#ffefbf',
      brass:['#a56854','#ffcd8d','#d58c60','#895245'],shade:'#c6e7d3',wash:'rgba(241,229,183,.17)'},
    {name:'午班',wall:['#c48974','#f4ca94','#c38d77'],sky:['#eca99b','#ffdf9b','#ffc993'],
      city:['#e8b58c','#d18e80','#a5787b'],wood:'#946967',trim:'#663e47',light:'#ffefc4',
      brass:['#a4664c','#ffdb9b','#cc805b','#8f5141'],shade:'#ffdec6',wash:'rgba(255,205,154,.16)'},
    {name:'晚班',wall:['#495275','#8a7aa4','#6b557d'],sky:['#504576','#ab7daf','#e79883'],
      city:['#a36f95','#81618c','#584f7e'],wood:'#645078',trim:'#40345e',light:'#ffce95',
      brass:['#945860','#f7ab7f','#bc6e67','#674058'],shade:'#c9b2da',wash:'rgba(112,86,136,.16)'}
  ];
  const metal=(g,x,y,a,b,t)=>blend(g,x,y,a,b,...t.brass);
  function cloud(g,x,y,size,ink){
    for(const [u,v,r] of [[0,0,21],[19,-11,26],[40,0,17],[57,4,11]])
      oval(g,x+u*size,y+v*size,r*size,r*.74*size,ink);
  }
  function pastryHouse(g,x,y,k,t,j) {
    g.save();g.translate(x,y);g.scale(k,k);
    const ink=t.city[j];
    box(g,-53,-112,106,123,7,ink);
    box(g,-47,-116,94,9,4,t.light);
    for(let i=0;i<7;i++)oval(g,-42+i*14,-109,7.2,10,t.light);
    path(g,'M-48 -118Q-63 -141 -38 -144Q-32 -170 -8 -173Q4 -176 11 -197Q39 -189 26 -161Q57 -158 50 -119Z',ink);
    path(g,'M-16 -179Q15 -155 26 -163M-44 -143Q12 -117 45 -140',null,t.light,3.2);
    for(let r=0;r<3;r++)for(let c=0;c<3;c++)box(g,-35+c*28,-84+29*r,12,19,6,j===2?t.light:t.shade);
    g.restore();
  }
  function arch(g,cx,t,night,rng){
    g.save();g.translate(cx,0);
    const frame=new Path2D('M-161 461V230 A161 161 0 0 1 161 230 V461Z');
    path(g,frame,null,'rgba(56,38,53,.22)',54);
    path(g,frame,null,t.trim,42);
    path(g,frame,null,metal(g,-150,45,177,311,t),35);
    path(g,frame,null,t.wood,11);
    g.save();g.clip(frame);
    g.fillStyle=blend(g,0,65,0,410,...t.sky);g.fillRect(-164,61,328,430);
    const sun=g.createRadialGradient(53,148,24,53,148,136);
    sun.addColorStop(0,'rgba(255,253,185,.65)');sun.addColorStop(1,'rgba(255,253,185,0)');
    dot(g,53,148,136,sun);
    dot(g,53,148,38,'#fffadb');
    if(night)dot(g,68,140,31,t.sky[1]);
    if(night)for(let i=0;i<32;i++)star(g,rng()*296-148,80+rng()*186,rng()*2.8+1,t.light,null,0,4);
    g.save();g.globalAlpha=.68;
    cloud(g,-143,171,.92,t.light);cloud(g,69,195,.79,t.light);cloud(g,-48,220,.68,t.light);
    g.restore();
    for(let i=0;i<7;i++){
      const u=-172+i*61,high=40+rng()*88;
      box(g,u,369-high,55,145,22,t.city[0]);
      rod(g,u+24,382-high,u+24,356-high,t.city[1],2);
      dot(g,u+24,351-high,7,t.city[1]);
    }
    pastryHouse(g,-113,413,.86,t,1);pastryHouse(g,104,397,.72,t,1);pastryHouse(g,-15,477,1.08,t,2);
    g.globalAlpha=.23;
    for(let j=0;j<3;j++){
      g.save();g.translate(-30+j*57,102);g.rotate(.51);
      box(g,0,-95,j===1?7:22,560,0,'#fff6cd');g.restore();
    }
    g.restore();
    for(let u of [-84,84]){
      rod(g,u,99,u,446,t.wood,9);rod(g,u-3,98,u-3,445,t.shade,2.5);
    }
    rod(g,-161,231,161,231,t.wood,10);rod(g,-161,229,161,229,t.shade,2);
    for(let i=0;i<=14;i++){
      const a=i*pi/14;
      dot(g,Math.cos(a)*176,230-Math.sin(a)*176,3.4,t.trim);
    }
    box(g,-190,362,380,22,6,metal(g,0,355,0,387,t),t.trim,3);
    g.restore();
  }
  function pan(g,x,y,r,t) {
    g.save();g.translate(x,y);g.rotate(-.17);g.scale(r,r);
    box(g,-8,-96,16,82,6,t.trim);
    oval(g,0,-95,8,14,null,t.trim,4);
    dot(g,0,0,49,metal(g,-46,-42,52,47,t),t.trim,4);
    dot(g,0,0,40,null,t.trim,3);
    dot(g,0,0,35,metal(g,36,28,-18,-41,t),t.light,2);
    path(g,'M-29 -7Q-25 -27 0 -31',null,t.light,3);
    g.restore();
  }
  function whisk(g,x,y,k,t) {
    g.save();g.translate(x,y);g.rotate(.18);g.scale(k,k);
    box(g,-7,-98,14,75,5,metal(g,-8,0,8,0,t),t.trim,2.5);
    for(const rx of [9,24]){
      const shape='M-3 -24 C-'+rx+' 5 -'+(rx+8)+' 58 0 55 C'+(rx+8)+' 57 '+rx+' -2 4 -24';
      path(g,shape,null,t.wood,4);path(g,shape,null,t.shade,1.1);
    }
    g.restore();
  }
  function lamp(g,x,y,k,t){
    g.save();g.translate(x,y);g.scale(k,k);
    rod(g,0,-145,0,-23,t.trim,4);
    const shine=g.createRadialGradient(0,9,5,0,9,97);
    shine.addColorStop(0,'rgba(255,242,165,.77)');shine.addColorStop(1,'rgba(253,220,164,0)');
    dot(g,0,9,97,shine);
    dot(g,0,8,15,'#fffdd6',t.light,2);
    box(g,-9,-31,18,16,5,t.trim);
    path(g,'M-35 5 Q-33 -19 -5 -23 H5 Q33 -19 35 5Z',metal(g,-29,0,28,-15,t),t.trim,2.5);
    box(g,-42,3,84,9,4,t.light,t.trim,2.5);
    g.restore();
  }
  function hall(book) {
    const t=worlds[book],rng=seed(2201+book);
    return S.paint(1430,540,(g,w,h)=>{
      g.fillStyle=blend(g,0,0,0,h,...t.wall);g.fillRect(0,0,w,h);
      for(let j=0;j<13;j++)for(let i=-1;i<18;i++){
        const x=i*83+(j%2?41:0),y=j*44;
        box(g,x,y,82,43,4,rng()>.54?'rgba(255,236,202,.075)':'rgba(34,61,71,.055)','rgba(39,49,64,.11)',1.7);
        rod(g,x+4,y+2,x+76,y+2,'rgba(255,237,205,.16)',1.8);
      }
      for(const cx of [367,1054])arch(g,cx,t,book===2,rng);
      for(const x of [80,702,1345]) {
        rod(g,x,0,x,453,t.trim,36);rod(g,x,0,x,453,metal(g,x-14,0,x+14,0,t),30);
        for(const y of [119,221,370])box(g,x-21,y,42,14,5,metal(g,x-19,0,x+18,0,t),t.trim,3);
      }
      rod(g,-5,60,w+6,60,t.trim,29);
      rod(g,-5,60,w+6,60,metal(g,0,45,0,77,t),23);
      for(let x=38;x<w;x+=149)box(g,x,41,18,37,6,metal(g,0,45,0,77,t),t.trim,2);
      for(const x of [48,577,1257]) {
        pan(g,x+5,159,.88,t);whisk(g,x+69,148,.88,t);pan(g,x+114,131,.65,t);
      }
      for(const x of [208,791,1222])lamp(g,x,116+(x%3)*12,1,t);
      g.fillStyle=t.wash;g.fillRect(0,0,w,h);
    });
  }
  function jar(g,x,y,k,t,v) {
    g.save();g.translate(x,y);g.scale(k,k);
    box(g,-30,-99,60,101,16,t.shade,t.trim,2.8);
    box(g,-27,-76,54,74,13,v===0?'#df8d84':v===1?'#f1c979':'#81c7b6');
    for(let n=0;n<25;n++){
      const u=-20+(n*17%40),v=-65+(n*29%58);
      oval(g,u,v,5,2.5,n%2?t.light:t.trim,null,0,n);
    }
    box(g,-26,-108,52,17,4,metal(g,-22,0,18,0,t),t.trim,2.4);
    rod(g,-21,-84,-21,-25,'#fff7d5',3);
    box(g,-21,-54,42,27,5,t.light,t.trim,1.6);
    star(g,0,-40,9,t.brass[0]);
    g.restore();
  }
  function mixer(g,x,y,k,t){
    g.save();g.translate(x,y);g.scale(k,k);
    box(g,-31,-28,165,29,14,t.wood,t.trim,3);
    path(g,'M-24 -7 Q-12 -93 -17 -146 L35 -129 Q16 -97 3 -17Z',t.wood,t.trim,3);
    box(g,-33,-158,162,55,27,t.wood,t.trim,3);
    box(g,60,-108,45,15,5,t.brass[2],t.trim,2);
    rod(g,82,-98,82,-52,t.trim,5);
    dot(g,1,-130,15,t.light,t.trim,3);
    dot(g,1,-130,7,t.brass[0]);
    rod(g,35,-145,105,-145,t.shade,4);
    for(let i=0;i<5;i++)rod(g,36+i*7,-129,32+i*7,-117,t.trim,3.2);
    path(g,'M24 -69 Q22 -28 58 -18 H111 Q139 -34 141 -69Z',metal(g,22,-47,143,-47,t),t.trim,3);
    box(g,18,-79,128,13,5,t.light,t.trim,2.5);
    rod(g,39,-61,50,-37,t.light,3);
    g.restore();
  }
  function worktop(book){
    const t=worlds[book];
    return S.paint(960,305,(g,w,h)=>{
      g.save();g.globalAlpha=.88;
      box(g,-4,133,w+8,172,0,t.wood);
      for(let x=0;x<w;x+=120){
        box(g,x+3,149,114,146,6,t.wood,t.trim,3);
        box(g,x+12,160,96,56,7,null,t.shade,2);
        dot(g,x+58,173,6,t.light,t.trim,1.8);
      }
      box(g,-8,118,978,28,6,metal(g,0,118,0,145,t),t.trim,3);
      box(g,-8,113,978,12,3,t.light,t.trim,2);
      for(let i=0;i<3;i++)jar(g,50+i*64,111,.85+(i%2)*.14,t,i);
      mixer(g,705,111,.94,t);
      for(const x of [450,545])for(let j=0;j<3;j++) {
        const y=107-j*20;
        box(g,x-37,y-14,74,20,10,['#c27970','#85b5a2','#ddb478'][j],t.trim,2);
        rod(g,x-32,y-3,x+32,y-3,t.light,4);
        rod(g,x-20,y-9,x+13,y-9,t.light,1.6);
      }
      jar(g,902,112,.68,t,2);g.restore();g.fillStyle=t.wash;g.fillRect(0,149,w,h);
    });
  }
  function valance(book){
    const t=worlds[book];
    return S.paint(960,69,g=>{
      for(let i=0;i<16;i++){
        g.save();g.translate(i*60,0);
        path(g,'M0 -4 V21 Q30 55 60 21 V-4Z','rgba(59,27,41,.28)');
        path(g,'M0 -4 V14 Q30 47 60 14 V-4Z',i%2?t.light:(book===2?'#9b5177':'#c85855'),t.trim,1.8);
        path(g,'M4 12 Q30 39 56 12',null,i%2?t.brass[2]:t.light,2.4);g.restore();
      }
    });
  }
  function layer(parent,book) {
    const scene=S.folder(parent,'parallax',0);
    const wall=S.sprite(scene,hall(book),0,0,0,'arches',0,0);
    const table=S.texture(worktop(book)),shade=S.texture(valance(book));
    const tables=[0,1].map((_,i)=>S.sprite(scene,table,i*960,235,2,'worktop',0,0));
    const shades=[0,1].map((_,i)=>S.sprite(scene,shade,i*960,0,3,'awning',0,0));
    return x=>{
      S.locate(wall,-x*.12,0);
      tables.forEach((n,i)=>S.locate(n,i*960-(x*.31)%960,235));
      shades.forEach((n,i)=>S.locate(n,i*960-(x*.46)%960,0));
    };
  }
  host.ShiftScenery=Object.freeze({layer,worlds});
})(window);
