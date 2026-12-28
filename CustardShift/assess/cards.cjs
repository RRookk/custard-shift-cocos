/* Printable input runs. No browser integration or in-game playback. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const W=require('./witness.json');
const bank=require('../pantry/courses.js');
const {create}=require('../play/entry.js');
const labels={edge:'离台',jump:'跳',queued:'预输入',grace:'宽限',dive:'急坠',land:'落台',spring:'反弹',crack:'击碎',check:'小旗',missing:'缺章',finish:'装盒',respawn:'复活',syrup:'入锅',spike:'尖糖'};
const lines=[
  '# 按键练习卡　｜　仅评审包',
  '',
  '每行先调整需要保持的按键，再按 K 推进五帧或按句点推进一帧。K×3、句点×2 合计 17 帧。标为「松开」时也要推进。连续两行都写到的同一个键保持按住，不重复按下。脚位、事件与计数都是执行完本行后的对照。脚位单位是像素。',
  '',
  '先由玩家自由探索，确定需要精确复查时再使用。游戏不会读取这张表。若中途错一步，可在逐帧练习中按 R 清空本次输入，从该关第一行重试。',
  '',
  '## 班次与主要技术',
  '',
  '| 班次 | 关卡 | 帧数 | 关卡提示 |',
  '|---:|---|---:|---|'
];
for(const r of W)lines.push('| '+r.id+' | '+r.name+' | '+r.frames+' | '+bank[r.id-1].tip+' |');
function add(row,caption,goal,lost){
  const level=bank[row.id-1],game=create(level);
  lines.push('','## '+caption,'','| 实际帧 | 保持 | 推进 | 脚位 x, y | 发生的事件 | 章 / 糖 |',
    '|---:|---|---|---|---|---:|');
  let t=0;
  for(const [n,keys] of row.input){
    const held=[[1,'←'],[2,'→'],[4,'空格'],[8,'X']].filter(([bit])=>bit&keys).map(([,title])=>title).join(' + ')||'松开';
    const advance=[Math.floor(n/5)>0?'K×'+Math.floor(n/5):'',n%5?'句点×'+(n%5):''].filter(Boolean).join('、');
    const events=[];
    for(let i=0;i<n;i++){
      t++;
      for(const tag of game.step(keys)){
        const [name,id]=tag.split(':');
        let word=name==='pick'?(level.items[+id][0]==='seal'?'取章':'收糖'):labels[name];
        A.ok(word);
        if(['land','spring','crack'].includes(name))word+=' '+id;
        events.push(t+' '+word);
      }
    }
    const s=game.snapshot();
    lines.push('| '+(n===1?t:(t-n+1)+'–'+t)+' | '+held+' | '+advance+' | '+s.body.x/8+', '+s.body.y/8+
      ' | '+(events.join('、')||'·')+' | '+s.seals+' / '+s.sweets+' |');
  }
  const end=game.snapshot();
  A.ok(end.finished&&end.sweets===goal&&end.deaths===lost&&end.time===row.frames);
}
for(const row of W)add(row,String(row.id).padStart(2,'0')+'　'+row.name,3,0);
add(require('./alternate.json'),'对照　｜　第一班不收水果糖',0,0);
add(require('./recovery.json')[0],'对照　｜　第四班旗后失误再满收集',3,1);
const file=path.join(__dirname,'turns.md'),text=lines.join('\n')+'\n';
if(process.argv.includes('--materialize')&&!fs.existsSync(file))fs.writeFileSync(file,text);
A.equal(fs.readFileSync(file,'utf8').replace(/\r/g,''),text);
console.log('PASS 12 practice cards and 2 contrast runs, rows',lines.filter(s=>/^\| \d+/.test(s)).length-12);
