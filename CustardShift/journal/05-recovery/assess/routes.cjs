/* Authored courses and reproducible input witness search. The search can only
   run the normal action masks. It never writes to a simulation snapshot. */
'use strict';
const M=require('../play/motor.js');
const rows=[
  ["晨烤小径","方向键移动，空格起跳。按住跳得更高。先拿烘焙章，再去装盒机。",1840,["c 0 424 265","c 335 369 180","c 600 311 195","c 883 390 245","c 1210 328 200","c 1495 404 345"],[],[[680,277],[354,277],[889,165],[1500,181]],null,"J1 J2 J3 J4 J5"],
  ["杏仁缺口","前面有上下两排尖糖。起跳后尽快松开，低低跃过缺口。",2050,["c 0 444 428","c 515 352 196","c 801 288 165","c 1046 385 408","c 1540 314 160","c 1786 393 264"],[[231,408,54,36],[1230,347,68,38],[215,260,86,62,"down"]],[[1630,277],[338,409],[800,204],[1270,240]],null,"J0:154:360:6 J1 J2 J3:0:1130 J3:1145:1365 J4 J5"],
  ["奶油高台","粉色花边是蛋白霜。先跳起来，在空中按 X 急坠，落上去就会弹高。",1930,["c 0 389 260","f 332 454 174","c 560 241 260","c 919 340 195","f 1195 431 169","c 1425 225 198","c 1705 323 225"],[],[[704,208],[583,153],[909,95],[1448,132]],null,"J1 B2 J3 J4 B5 J6"],
  ["焦糖薄脆","画有裂纹的糖脆可以站立。跳到上方按 X 砸穿它，去下层拿烘焙章。",2030,["c 0 370 235","s 304 302 225","c 288 463 260","c 635 382 232","s 939 323 222","c 912 469 295","f 1297 422 166","c 1527 198 176","c 1785 308 245"],[],[[415,428],[324,212],[635,313],[1545,115]],[696,3],"J1 D2 J3 J4 D5 J6 B7 J8"],
  ["酥皮夹心","两个动作连成一串。砸碎糖脆后，落到下面的蛋白霜上可以直接弹起。",2280,["c 0 371 250","s 335 285 199","f 313 464 259","c 566 236 316","c 968 328 170","s 1220 271 191","f 1211 449 216","c 1451 207 172","c 1704 309 196","c 1980 412 300"],[],[[1541,173],[426,252],[598,147],[1476,132]],[1050,4],"J1 F3 J4 J5 F7 J8 J9"],
  ["升降烤盘","铜质托盘沿轨道往返。站稳后等待合适的高度，再跳向上一层。",2230,["c 0 441 279","l 350 431 177 0 -137 164 64","c 609 236 208","c 914 325 257","c 1262 434 187","l 1521 412 166 0 -138 174 43","c 1767 213 170","c 2008 310 222"],[],[[703,201],[370,278],[908,88],[1779,118]],[1052,3],"J1 J2 J3 J4 J5 J6 J7"],
  ["可可传送带","箭头带会推着你走。先低跳越过夹口，逆风时持续跑动。",2400,["c 0 421 240","b 313 372 316 13","c 717 292 205","b 1003 383 356 -14","c 1435 309 210","f 1735 423 172","c 1970 228 155","c 2180 335 220"],[[476,338,46,34],[1158,350,60,33],[460,169,82,70,"down"]],[[1533,274],[390,337],[1210,225],[1986,112]],[805,2],"J1:0:385 J1:406:564:6 J2 J3:0:1070 J3:1085:1270 J4 J5 B6 J7"],
  ["晃动的布蕾","有些口子要让托盘帮你跨过。落脚后别急着走，等托盘靠近下一块蛋糕。",2470,["c 0 405 258","l 329 377 154 130 0 172 105","f 706 439 164","c 922 239 267","s 1264 292 172","c 1248 458 243","l 1576 396 165 128 0 168 24","c 1956 323 201","c 2245 395 225"],[],[[1388,424],[603,210],[950,126],[1946,241]],[1064,3],"J1 J2 B3 J4 D5 J6 J7 J8"],
  ["两张加急单","收齐两枚烘焙章。上面的糖脆挡着下层，第一枚在低处。",2650,["c 0 347 216","s 295 267 170","s 291 342 181","c 270 464 241","b 575 389 224 -16","l 885 363 153 0 -115 158 90","c 1118 190 257","s 1454 281 184","f 1420 462 248","c 1709 232 192","b 1977 318 280 14","c 2338 411 312"],[],[[385,431],[1809,199],[310,179],[605,302],[1996,87]],[1244,6],"J1 D3 J4 J5 J6 J7 F9 J10 J11"],
  ["温度调节台","先用传送带找起跳点，再利用升降托盘靠近高处。急坠落地可以尽快站稳。",2870,["c 0 405 240","b 320 339 323 -12","l 726 312 172 0 -95 164 128","c 978 155 219","s 1270 251 177","f 1252 448 227","c 1522 225 255","l 1846 273 170 123 0 164 30","c 2216 369 339","c 2634 290 236"],[[470,307,54,32],[2370,337,54,32]],[[1091,121],[2480,333],[734,175],[1529,139],[2157,112]],[1620,6],"J1:0:399 J1:400:583 J2 J3 J4 F6 J7 J8:0:2280 J8:2295:2488 J9"],
  ["反向出炉","第二枚章在回头路上。砸下去后向左短跳到蛋白霜，再向左弹高。",2880,["c 0 393 227","l 298 371 158 108 0 160 123","c 650 334 220","c 948 316 190","s 1211 250 197","c 1181 438 329","f 963 461 160","c 710 189 177","b 1588 353 279 -12","s 1941 290 167","f 1930 472 212","c 2174 235 151","l 2404 302 145 80 0 148 117","c 2684 369 196"],[],[[1297,404],[801,153],[610,207],[1041,428],[2188,155]],[1438,5],"J1 J2 J3 J4 D5 J6:0:0:5 B7 V7:0:777 J3 J5 J8 J9 F11 J12 J13"],
  ["闭店前的盛宴","把急坠、碎糖、回弹和移动托盘连在一起。没有倒计时，观察轨道再起跳。",3350,["c 0 382 238","s 314 300 176","f 294 458 231","c 548 221 213","l 841 281 167 104 0 158 29","b 1212 362 321 -14","c 1614 285 192","s 1890 222 189","s 1881 304 200","f 1876 471 222","c 2129 227 184","c 2380 336 192","l 2650 378 146 0 -135 180 36","c 2886 181 172","c 3138 296 212"],[[1373,326,53,36],[1363,160,81,70,"down"]],[[660,188],[2981,148],[560,149],[1174,127],[2148,148]],[1710,6],"J1 F3 J4 J5:0:1290 J5:1295:1472:6 J6 J7 F10 J11 J12 J13 J14"]
];
const kinds={c:'cake',f:'foam',s:'crisp',b:'belt',l:'lift'};
function material(row){
  const [name,tip,width,layout,spikes,points,save,actions]=row;
  const slabs=layout.map(text=>{
    const [kind,...n]=text.split(' ');
    return [kinds[kind],...n.map(Number)];
  });
  const items=points.map(([x,y],i)=>[i<points.length-3?'seal':'sweet',x,y]);
  const level={name,tip,width,slabs,start:[78,0],exit:[width-85,slabs.length-1],spikes,items};
  if(save)level.save=save;
  return {level,sequence:actions.split(' ')};
}
const U=M.F.unit;
const sign=x=>x<0?1:x>0?2:0;
function playAgent(level,prefix) {
  const game=M.create(level);
  for(const m of prefix)game.step(m);
  let snap=game.snapshot(),last=[];
  const tail=[],initialLosses=snap.deaths;
  const x=()=>snap.body.x/U, y=()=>snap.body.y/U;
  const loc=idx=>M.surface(game.course.slabs[idx],snap.phase);
  const middle=idx=>(loc(idx).x+game.course.slabs[idx].w/2)/U;
  function step(mask) {
    tail.push(mask);last=game.step(mask);snap=game.snapshot();
    if(snap.deaths!==initialLosses)throw Error('out '+x()+' '+y()+' '+last.join('/'));
    if(tail.length>490)throw Error('timeout '+x()+' '+y());
  }
  function steer(aim) {
    const p=snap.body,g=p.floor>=0,dist=aim*U-p.x,v=p.vx;
    if(Math.abs(dist)<=14 && Math.abs(v)<=8)return 0;
    if(dist*v<=0)return sign(dist);
    const brake=g?M.F.brake:M.F.air;
    if(v*v/(2*brake)>=Math.abs(dist)+5)return sign(-v);
    return sign(dist);
  }
  function segment(piece,wait,margin) {
    const [label,launchAt,aimAt,hold]=piece.split(':'),mode=label[0],to=Number(label.slice(1));
    const start=snap.body.floor;
    const source=game.course.slabs[start];
    if(!source)throw Error('unsupported start');
    const target=()=>Number(aimAt)||middle(to);
    const dir=target()>=x()?1:-1;
    step(0);
    for(let t=0;t<wait;t++)step(0);
    if(mode==='V') {
      for(let tick=0;tick<65;tick++){
        if(Math.abs(x()-target())<4&&Math.abs(snap.body.vx)<5)break;
        step(steer(target()));
      }
    } else if(mode==='J') {
      for(;;) {
        const here=loc(start);
        const edge=Number(launchAt)||(dir===1?(here.x+source.w)/U-margin:here.x/U+margin);
        if((edge-x())*dir<=0)break;
        step(sign(dir));
        if(snap.body.floor<0 && margin>=0)throw Error('edge '+x());
      }
      step(4|sign(dir));
      if(!last.includes('jump'))throw Error('no jump');
    } else {
      const mark=Number(launchAt)||middle(start)+(mode==='D'?0:dir*20);
      for(let t=0;t<56;t++){
        if(Math.abs(x()-mark)<4&&Math.abs(snap.body.vx)<=6)break;
        step(steer(mark));
      }
      for(let t=0;t<4;t++)step(4);
      step(8);
      if(!last.includes('dive'))throw Error('no dive');
      let broken=last.some(e=>e.startsWith('crack:'));
      let spring=last.some(e=>e.startsWith('spring:'));
      for(let t=0;t<45 && !spring && snap.body.floor<0;t++){
        step(8);
        broken=broken||last.some(e=>e.startsWith('crack:'));
        spring=spring||last.some(e=>e.startsWith('spring:'));
      }
      if((mode==='F'||mode==='D')&&!broken)throw Error('no shell');
      if((mode==='B'||mode==='F')&&!spring)throw Error('no bounce');
    }
    for(let t=0;t<95 && snap.body.floor<0;t++)step(steer(target())|(!hold||t+1<Number(hold)?4:0));
    if(snap.body.floor!==to)throw Error('land '+snap.body.floor+' at '+x()+' '+y());
    return {endX:x(),tail,bag:snap.bag,phase:snap.phase};
  }
  function finish() {
    while(!snap.finished&&tail.length<225) {
      step(2);
      if(last.includes('missing'))throw Error('missing seal');
    }
    if(!snap.finished)throw Error('no exit');
    return {sweets:snap.sweets,bag:snap.bag,tail};
  }
  return {segment,finish,floor:()=>snap.body.floor};
}
function seek(row,prefix=[],past=0) {
  const {level,sequence}=material(row);
  const masks=prefix.slice(),moves=[];
  let from=past?Number(sequence[past-1].split(':')[0].slice(1)):0;
  for (const piece of sequence.slice(past)) {
    const to=+piece.split(':')[0].slice(1);
    const moving=level.slabs[from][0]==='lift'||level.slabs[to][0]==='lift';
    const waits=moving?Array.from({length:33},(_,i)=>i*6):[0];
    const margins=piece[0]==='J'?[34,17,5,50,-4]:[34];
    let found=null,firstError,lastError;
    outer:for(const margin of margins)for(const wait of waits) {
      try{
        const result=playAgent(level,masks).segment(piece,wait,margin);
        found={...result,wait,margin};break outer;
      }catch(e){firstError=firstError||e.message;lastError=e.message;}
    }
    if(!found)return {name:level.name,error:{piece,from,firstError,lastError},masks,moves};
    const {tail,endX,bag,phase,wait,margin}=found;
    masks.push(...tail);moves.push({piece,endX,bag,phase,wait,margin});from=to;
  }
  try {
    const final=playAgent(level,masks).finish();
    masks.push(...final.tail);
    const missed=level.items.map((_,i)=>i).filter(i=>!(final.bag&(1<<i)));
    return {name:level.name,missed,moves,masks};
  }catch(e){return {name:level.name,error:{msg:e.message},moves,masks};}
}
module.exports={seek,material,rows,encode};

function encode(masks){
  const pairs=[];
  for(const m of masks) {
    const last=pairs[pairs.length-1];
    if(last&&last[1]===m)last[0]++;
    else pairs.push([1,m]);
  }
  return pairs;
}
function stamp(s,m) {
  const p=s.body;
  return [m,p.x,p.y,p.vx,p.vy,p.floor,s.phase,s.time,s.bag,s.broken,s.deaths,s.freeze,Number(!!s.checkpoint),Number(s.finished)];
}
if(require.main===module){
  const fs=require('node:fs'),P=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto');
  const courses=[],cases=[];
  for(const row of rows) {
    const {level}=material(row),solution=seek(row);
    A.ok(!solution.error,JSON.stringify(solution.error));A.deepEqual(solution.missed,[]);
    courses.push(level);
    const g=M.create(level),hash=crypto.createHash('sha256'),events=[];
    for(const m of solution.masks){
      const out=g.step(m),s=g.snapshot();
      if(out.length)events.push([s.time,...out]);
      hash.update(stamp(s,m).join(',')+'\n');
    }
    const s=g.snapshot();
    A.ok(s.finished&&s.ready&&s.sweets===3&&s.time===solution.masks.length&&s.deaths===0);
    A.equal(!!s.checkpoint,!!level.save);
    const view={};
    for(const [at,...tags] of events){
      for(const tag of tags){const key=tag.split(':')[0];view[key]=(view[key]||0)+1;}
    }
    const record={id:courses.length,name:level.name,frames:s.time,counts:view,
      waits:solution.moves.filter(m=>m.wait).map(m=>[m.piece,m.wait]),
      input:encode(solution.masks),events,traceSHA256:hash.digest('hex')};
    cases.push(record);
    console.log('PASS',courses.length,'ticks',s.time,'leaps',view.jump,'dives',view.dive||0,'bounces',view.spring||0,'breaks',view.crack||0,'picks',view.pick);
  }
  const raw="/* Twelve fixed courses. No pilot inputs or saved positions. */\n"+
    "(function(root){\n  'use strict';\n  const courses=[\n    "+courses.map(c=>JSON.stringify(c)).join(',\n    ')+
    "\n  ];\n  if(typeof module==='object'&&module.exports)module.exports=courses;\n  else root.BakingCourses=courses;\n})(typeof globalThis==='object' ? globalThis : this);\n";
  for(const [file,body] of [['../pantry/courses.js',raw],['witness.json',JSON.stringify(cases,null,2)+'\n']]) {
    const f=P.resolve(__dirname,file);
    if(!fs.existsSync(f)&&process.argv.includes('--materialize')){
      fs.mkdirSync(P.dirname(f),{recursive:true});fs.writeFileSync(f,body);
    }
    A.equal(fs.readFileSync(f,'utf8').replace(/\r/g,''),body);
  }
  console.log('PASS',courses.length,'complete runs, ticks',cases.reduce((a,v)=>a+v.frames,0),'zero falls, all orders and sweets');
}
