/* Player controls, fixed-step clock, training readout and receipt screens. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id),courses=BakingCourses,Art=Confection;
  const keys={37:1,65:1,39:2,68:2,32:4,38:4,87:4,90:4,40:8,83:8,88:8};
  const controller=new Map(),pads=[...document.querySelectorAll('[data-pad]')];
  const icons={
    atlas:'M5 4H19V21L16 19L14 21L12 19L10 21L8 19L5 21ZM9 8H15M9 12H15M9 16H13',
    audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
    guide:'M12 3A9 9 0 1 1 11.99 3ZM9 9Q9 6 12 6Q16 6 15 9Q15 11 12 12V13M12 16V16.5',
    time:'M12 5A8 8 0 1 1 11.99 5ZM12 9V13L15 15M9 2H15M18 7L20 5',
    restart:'M4 11A8 8 0 1 1 6 18M3 5V12H10',
    pause:'M7 5H9V19H7ZM15 5H17V19H15Z',
    left:'M19 12H5M11 5L4 12L11 19',
    right:'M5 12H19M13 5L20 12L13 19',
    down:'M5 6L12 12L19 6M5 13L12 19L19 13',
    up:'M12 17V4M5 11L12 4L19 11M5 21H19',
    bulb:'M9 17Q8 14 6 12A7 7 0 1 1 18 12Q16 14 15 17ZM10 21H14M12 17V12L9 9M12 12L15 9',
    lab:'M4 4H20V20H4ZM8 8L13 12L8 16ZM16 8V16',
    cross:'M6 6L18 18M6 18L18 6'
  };
  const svg=name=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="'+
    (['left','right','up','down'].includes(name)?3:2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  document.querySelectorAll('[data-glyph]').forEach(i=>i.innerHTML=svg(i.dataset.glyph));
  $('emblem').append(Art.flan('happy',1.5));
  $('sealIcon').append(Art.token('seal'));$('sweetIcon').append(Art.token('sweet'));
  const modal=$('sheet'),modes=['早班','午班','晚班'];
  const two=n=>('0'+n).slice(-2);
  function time(ticks) {
    const centis=Math.floor(ticks*100/60);
    return String(Math.floor(centis/6000)).padStart(2,'0')+':'+two(Math.floor(centis/100)%60)+'.'+two(centis%100);
  }
  let store;
  try{store=window.localStorage;}catch(_){store=null;}
  const keeper=PuddingGame.record(store,courses.length);
  let profile=keeper.read(),level=profile.selected,lab=false,clock=0,stepLater=0,started=false;
  let ctx,game,s,view,showFor=0,completeIn=-1,sound=null,span=960,readout='',lastMessage='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function readySound(){
    if(profile.muted||lab)return;
    try{
      if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();
      if(sound.state==='suspended')sound.resume().catch(()=>{});
    }catch(_){}
  }
  function tone(what){
    if(!sound||profile.muted||lab||document.hidden)return;
    const notes={
      jump:[[330,555,.112]],dive:[[265,77,.138]],spring:[[423,952,.16],[765,1318,.19]],
      crack:[[177,82,.08],[91,55,.11]],pick:[[740,925,.08],[1089,1215,.12]],
      check:[[442,480,.12],[660,700,.14]],finish:[[392,396,.24],[494,494,.26],[587,591,.32],[784,788,.46]],
      burn:[[220,155,.14],[145,91,.22]],setup:[[622,682,.13]]
    }[what];
    if(!notes)return;
    try {
      notes.forEach(([hz,end,span],i)=>{
        const voice=sound.createOscillator(),gain=sound.createGain();
        const t=sound.currentTime+i*(what==='finish'?.113:.058);
        voice.type=['dive','burn','crack'].includes(what)?'triangle':'sine';
        voice.frequency.setValueAtTime(hz,t);voice.frequency.exponentialRampToValueAtTime(end,t+span);
        gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.082,t+.009);
        gain.gain.exponentialRampToValueAtTime(.0001,t+span);
        voice.connect(gain);gain.connect(sound.destination);
        voice.onended=()=>{voice.disconnect();gain.disconnect();};
        voice.start(t);voice.stop(t+span+.01);
      });
    }catch(_){}
  }
  function status(){
    profile=keeper.read();
    const muted=profile.muted;
    $('completed').textContent=profile.wins.filter(Boolean).length+' / '+courses.length;
    $('audio').setAttribute('aria-label',muted?'开启声音':'静音');
    $('audio').setAttribute('aria-pressed',String(!muted));
    $('audio').querySelector('i').innerHTML=svg(muted?'mute':'audio');
    $('audio').querySelector('span').textContent=muted?'静音':'声音';
    $('saveText').textContent=profile.writable?'':'本次进度仅保留在内存';
    const best=profile.wins[level];
    $('best').textContent=best?'本关最佳　'+best.sweets+' 颗糖　·　'+time(best.ticks):'收齐烘焙章即可装盒，水果糖可选';
  }
  function muted() {
    keeper.mute(!profile.muted);status();
    if(!profile.muted){readySound();tone('setup');}
    else if(sound)sound.suspend().catch(()=>{});
  }
  function announce(text,kind='',duration=1.12) {
    if(lab)return;
    const note=$('feedback');
    note.textContent=text;note.dataset.type=kind;
    note.hidden=false;showFor=duration;
  }
  function updateCounters(force=false) {
    const raw=courses[level],t=s.time;
    const seals=raw.items.length-3;
    const line=s.seals+' / '+seals+'|'+s.sweets+' / 3';
    if(force||readout!==line){
      readout=line;
      [$('orders').textContent,$('sweets').textContent]=line.split('|');
    }
    if(force||lab||t%2===0||s.finished)$('clock').textContent=time(t);
    $('distance').value=Math.round(s.body.x/8);
    if(lab){
      const p=s.body;
      $('inspector').textContent='帧 '+t+'　X '+(p.x/8)+'　Y '+(p.y/8)+'　纵速 '+(p.vy/8)+
        '　宽限 '+p.grace+'　预输入 '+p.buffer;
    }
    $('here').hidden=started||lab;
    if(!started){
      $('here').style.left=(100*raw.start[0]/span)+'%';
      $('here').style.top=(100*(s.body.y/8-72)/540)+'%';
    }
  }
  function direction(scene){
    if(lab||showFor>0||s.finished){$('where').hidden=true;return;}
    const token=game.course.items.find(it=>it.type==='seal'&&!(s.bag&(1<<it.i)));
    const need=token||game.course.exit;
    const ahead=need.x/8>scene.left+scene.span-8,behind=need.x/8<scene.left+8;
    const flag=$('where');flag.hidden=!(ahead||behind);
    if(!flag.hidden) {
      const destination=token?'烘焙章':'装盒机';
      const text=ahead?destination+' →':'← '+destination;
      if(lastMessage!==text){flag.textContent=text;flag.className=ahead?'next':'back';lastMessage=text;}
    }
  }
  const held=()=>{let bits=0;for(const v of controller.values())bits|=v;return bits;};
  function highlight(){
    const m=held();
    pads.forEach(el=>el.classList.toggle('active',!!(m&Number(el.dataset.pad))));
  }
  function release(){controller.clear();stepLater=0;clock=0;highlight();}
  function bind(id,mask,down){
    if(!down){controller.delete(id);highlight();return;}
    if(modal.open||s.finished||controller.has(id))return;
    readySound();
    controller.set(id,mask);
    stepLater|=mask;
    started=true;
    $('here').hidden=true;
    highlight();
  }
  function feedback(tag) {
    const k=tag.split(':')[0];
    view.effect(tag,s);
    if(k==='spike'||k==='syrup') {
      announce((k==='spike'?'碰到尖糖':'掉进了果酱')+'　·　'+(s.checkpoint?'回到小旗':'回到起点'),'loss',.73);
      tone('burn');return;
    }
    if(k==='check')announce('小旗已点亮　·　进度暂存','check');
    if(k==='pick'){
      const kind=game.course.items[+tag.split(':')[1]].type;
      if(kind==='seal')announce(s.ready?'烘焙章已齐，前往装盒机':'收好一枚烘焙章','check');
    }
    if(k==='missing')announce('还缺章，按箭头找回或重来','loss',2.05);
    tone(k);
  }
  function tick(){
    if(s.finished||s.paused)return;
    const mask=held()|stepLater;
    stepLater=0;
    const events=game.step(mask);
    s=game.snapshot();
    events.forEach(feedback);
    if(s.finished) {
      completeIn=lab?0:.32;
      if(!lab)keeper.settle(level,{sweets:s.sweets,ticks:s.time,deaths:s.deaths});
      status();
    }
  }
  function freeze() {
    release();
    game.pause(true);s=game.snapshot();
  }
  function unfreeze() {
    if(modal.open)return;
    release();game.pause(false);s=game.snapshot();
    if(!s.finished)ctx.board.focus({preventScroll:true});
  }
  function dismiss(){
    if(modal.open)modal.close();
    unfreeze();
  }
  function startAt(n,practice=false){
    if(modal.open)modal.close();
    release();
    const raw=courses[n];
    const keep=game&&n===level;
    level=n;lab=practice;
    keeper.select(n);
    if(keep){game.restart();view.reset();}
    else {
      game=PuddingGame.create(raw);
      view=PuddingView.create(ctx.layer,game.course,Math.floor(n/4),span);
    }
    s=game.snapshot();started=false;completeIn=-1;showFor=0;
    $('feedback').hidden=true;
    $('book').textContent=modes[Math.floor(n/4)]+'　·　'+(n%4+1)+'/4';
    $('serial').textContent=two(n+1);$('name').textContent=raw.name;
    $('labPane').hidden=!lab;
    $('distance').max=raw.width;$('tip').textContent=lab?'按住动作键，再推进帧数。绿色矩形标出判碰范围，练习不保存成绩。':raw.tip;
    $('training').lastChild.textContent=lab?'回到正式班次':'逐帧练习';
    status();updateCounters(true);direction(view.draw(s,0,lab));
  }
  function frame(dt){
    if(!game||modal.open)return;
    if(started&&!lab&&!s.finished) {
      clock+=dt*60;
      let emitted=0;
      while(clock>=1 && emitted<6 && !s.finished){
        tick();clock-=1;emitted++;
      }
      if(emitted)updateCounters();
    }
    if(showFor>0&&(showFor-=dt)<=0)$('feedback').hidden=true;
    const scene=view.draw(s,dt,lab);
    direction(scene);
    const flash=$('flash');
    flash.hidden=reduced.matches||!scene.flash;
    if(!flash.hidden)flash.style.opacity=String(scene.flash*.8);
    if(completeIn>=0&&(completeIn-=dt)<=0){completeIn=-1;receipt();}
  }
  function advance(n){
    if(!lab||modal.open||s.finished)return;
    started=true;
    for(let j=0;j<n&&!s.finished;j++)tick();
    updateCounters(true);view.draw(s,0,true);
  }
  function show(name,html) {
    freeze();
    modal.dataset.kind=name;$('sheetBody').innerHTML=html;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    const initial=modal.querySelector('[data-first]');
    if(initial)initial.focus({preventScroll:true});
  }
  function receipt(){
    const last=level+1===courses.length;
    show('done','<div class="center"><div id="winner"></div><p>'+two(level+1)+'　·　'+courses[level].name+'</p>'+
      '<h2 id="sheetTitle">'+(lab?'练习完成':last&&profile.wins.every(Boolean)?'全班次送达':'装盒完成')+'</h2>'+
      '<p class="rank">水果糖 '+s.sweets+' / 3　·　烘焙章 '+s.seals+' 枚</p>'+
      '<p>耗时 '+time(s.time)+'　·　失误 '+s.deaths+' 次</p>'+
      '<p class="caption">'+(lab?'逐帧练习不记入正式成绩。':s.sweets===3?'三颗水果糖，装满一整盒。':'还可以重试，顺路多收几颗糖。')+'</p></div>'+
      '<div class="sheetButtons"><button id="again">重试</button><button id="list">班表</button><button class="hot" data-first id="next">'+
      (last?'回首班':'下一班')+'</button></div>');
    $('winner').append(Art.flan('happy',2));
    $('again').onclick=()=>startAt(level,lab);
    $('list').onclick=map;
    $('next').onclick=()=>startAt((level+1)%courses.length,lab);
  }
  function map(){
    let html='<h2 id="sheetTitle">今日班表</h2><p>已完成 '+profile.wins.filter(Boolean).length+' / 12 关　　水果糖 '+
      profile.wins.reduce((n,v)=>n+(v?v.sweets:0),0)+' / 36</p>';
    for(let group=0;group<3;group++){
      html+='<h3>'+modes[group]+'　·　'+['基础烘焙','托盘与流水线','复合订单'][group]+'</h3><div class="row">';
      for(let j=group*4;j<group*4+4;j++){
        const record=profile.wins[j];
        html+='<button data-course="'+(j+1)+'" '+(level===j?'aria-current="page" ':'')+(record?'class="cleared"':'')+'>'+
          '<b>'+two(j+1)+'</b><small>'+courses[j].name+'</small><span>'+(record?record.sweets+' 颗糖':'待开工')+'</span></button>';
      }
      html+='</div>';
    }
    show('list',html+'<p class="caption">所有班次均可选。点选后该班从头开始，已有的最佳成绩保留。</p>');
    modal.querySelectorAll('[data-course]').forEach(btn=>btn.onclick=()=>startAt(+btn.dataset.course-1));
  }
  function pause() {
    if(modal.open){dismiss();return;}
    if(s.finished){receipt();return;}
    show('pause','<h2 id="sheetTitle">工坊休息中</h2><p>'+two(level+1)+'　'+courses[level].name+'　·　'+time(s.time)+'</p>'+
      '<p>本班失误 '+s.deaths+' 次。'+(s.checkpoint?'小旗已点亮。':'下一次失误会回到起点。')+'</p>'+
      '<div class="sheetButtons"><button id="list">班表</button><button id="again">重来</button><button class="hot" id="resume" data-first>继续</button></div>');
    $('list').onclick=map;$('again').onclick=()=>startAt(level,lab);$('resume').onclick=dismiss;
  }
  function help(){
    show('guide','<h2 id="sheetTitle">上工指南</h2>'+
      '<p><strong>先收章，再装盒。</strong> 帽子图案的金章是订单凭证。收齐后站上终点蛋糕，走入装盒机。彩色水果糖可选，每关三颗。若漏掉后无法折返，按 R 或顶部回转箭头重来。</p>'+
      '<h3>跑跳与急坠</h3><p>A / D 或左右方向键移动。空格、上方向键或 Z 跳跃。按住跳得高，早松手可以通过低矮缺口。跳跃键需要松开后再按。</p>'+
      '<p>腾空后按 X 或下方向键急坠。砸穿有裂纹的薄糖层，落在双箭头的粉色蛋白霜上会高高弹起。正常落下会站稳。弹起后可松开 X 再次急坠。</p>'+
      '<p>有箭头的传送带会推你走。铜盘沿轨道移动，站稳后可以等待。尖糖和底部果酱会使你出局。经过小旗时请踩到它脚下的安全蛋糕，重生恢复当时的收集和地形。</p>'+
      '<h3>键盘与触控</h3><p>可同时按住底部方向与动作按钮。画面从左到右也划分成左移、右移、急坠和跳跃四区。P 暂停，R 重来，L 班表，M 静音，I 说明。</p>'+
      '<p>计时从第一次操作开始，没有时间限制。本关纪录优先收集更多，其次用时更短，再次失误更少。刷新从上次班次的起点开始。</p>'+
      '<div class="sheetButtons"><button id="tryLab">逐帧练习</button><button id="resume" data-first class="hot">回到工坊</button></div>'+
      '<p class="caption">练习会从本关起点开始，不计入正式成绩。Cocos2d-JS v3.12　·　Custard Shift</p>');
    const notices=$('puddingRights');
    if(notices){
      const block=document.createElement('details'),summary=document.createElement('summary'),legal=document.createElement('pre');
      const docs=JSON.parse(notices.textContent);
      summary.textContent='作品使用范围和引擎许可';
      legal.textContent=(docs.rights+'\n\n'+Object.values(docs.licenses).join('\n')).replace(/\x08/g,'');
      block.append(summary,legal);$('sheetBody').append(block);
    }
    $('resume').onclick=dismiss;$('tryLab').onclick=()=>startAt(level,true);
  }
  function labOffer(){
    if(lab){startAt(level,false);return;}
    if(!started){startAt(level,true);return;}
    show('lab','<h2 id="sheetTitle">逐帧练习</h2><p>练习会从本关起点开始。按住动作，再用句点或 K 推进。当前未完的进度将重置，已有最佳成绩不会改变。</p>'+
      '<div class="sheetButtons"><button id="cancel" data-first>保留本局</button><button class="hot" id="goLab">进入练习</button></div>');
    $('cancel').onclick=dismiss;$('goLab').onclick=()=>startAt(level,true);
  }
  function key(code,down){
    if(keys[code]){bind('key-'+code,keys[code],down);return;}
    if(down&&code===80&&modal.open&&modal.dataset.kind==='pause'){dismiss();return;}
    if(!down||modal.open)return;
    if(code===80||code===27)pause();
    if(code===77)muted();
    if(code===76)map();
    if(code===73)help();
    if(code===82)startAt(level,lab);
    if(code===190)advance(1);
    if(code===75)advance(5);
  }
  function start(context) {
    ctx=context;span=ctx.span;
    $('atlas').onclick=map;$('audio').onclick=muted;$('guide').onclick=help;
    $('restart').onclick=()=>startAt(level,lab);$('pause').onclick=pause;
    $('training').onclick=labOffer;$('leaveLab').onclick=()=>startAt(level,false);
    $('one').onclick=()=>advance(1);$('five').onclick=()=>advance(5);
    $('close').onclick=()=>s.finished?startAt(level,lab):dismiss();
    modal.addEventListener('cancel',e=>{e.preventDefault();$('close').click();});
    modal.addEventListener('click',e=>{if(e.target===modal)$('close').click();});
    for(const button of pads){
      const send=(e,down)=>ctx.command({id:'pointer-'+e.pointerId,mask:+button.dataset.pad,down});
      button.addEventListener('pointerdown',e=>{
        e.preventDefault();button.setPointerCapture(e.pointerId);send(e,true);
      });
      for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,e=>send(e,false));
      button.addEventListener('contextmenu',e=>e.preventDefault());
      button.addEventListener('click',e=>{
        if(e.detail!==0)return;
        ctx.command({id:'keyboard-tap',mask:+button.dataset.pad,down:true});
        ctx.command({id:'keyboard-tap',mask:+button.dataset.pad,down:false});
      });
    }
    startAt(level);
  }
  KitchenStudio.build({
    start,frame,key,
    routeKey:k=>modal.open ? modal.dataset.kind==='pause'&&k===80 : !!keys[k]||[27,73,75,76,77,80,82,190].includes(k),
    pad:e=>bind(e.id,e.mask,e.down),
    touch:(p,down,width)=>{
      const ratio=p.x/width;
      bind('touch-'+p.id,ratio<.215?1:ratio<.43?2:ratio<.715?8:4,down);
    },
    rest:()=>{if(started&&!modal.open&&!s.finished&&!lab)pause();else release();},
    resize:w=>{span=w;view.resize(w);updateCounters(true);}
  });
})();
