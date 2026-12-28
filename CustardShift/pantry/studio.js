/* Kitchen stage. Cocos owns the visible canvas, sprites, touch dispatch and clock.
   Textures are drawn locally. A 1200 x 675 canvas represents 960 x 540 points. */
(function(host){
  'use strict';
  const scale=1.25,W=960,H=540;
  function paint(w,h,artist) {
    const bitmap=document.createElement('canvas');
    bitmap.width=Math.ceil(w*scale);bitmap.height=Math.ceil(h*scale);
    const ink=bitmap.getContext('2d');
    ink.scale(bitmap.width/w,bitmap.height/h);
    ink.lineCap='round';ink.lineJoin='round';
    artist(ink,w,h);
    return bitmap;
  }
  function texture(bitmap) {
    const out=new cc.Texture2D();
    out.initWithElement(bitmap);
    out.handleLoadedTexture();
    return out;
  }
  function locate(node,x,y){node.setPosition(x*scale,(H-y)*scale);return node;}
  function folder(parent,name,z) {
    const n=new cc.Node();n.kitchenPart=name;parent.addChild(n,z);return n;
  }
  function sprite(parent,source,x,y,z,name,ax=.5,ay=.5) {
    const visual=new cc.Sprite(source instanceof cc.Texture2D?source:texture(source));
    visual.setAnchorPoint(ax,1-ay);visual.kitchenPart=name;
    parent.addChild(visual,z);
    return locate(visual,x,y);
  }
  function build(program) {
    const board=document.getElementById('kitchen'),port=document.getElementById('viewport');
    let started=false,span=W;
    const buttonEvent='custard-control';
    function measure(){
      const r=port.getBoundingClientRect();
      if(r.height>0)span=Math.min(W,H*r.width/r.height);
      if(started&&program.resize)program.resize(span);
    }
    function translate(t) {
      const bounds=board.getBoundingClientRect(),loc=t.getLocation();
      return {x:W*loc.x/bounds.width,y:H*(1-loc.y/bounds.height),id:t.getID()};
    }
    function keys(e){
      if(!started)return;
      if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab'||e.repeat) {
        if(e.target===board)e.stopImmediatePropagation();
        return;
      }
      const k=e.keyCode;
      if(e.target!==board&&program.routeKey(k,e.target,e.type==='keydown')) {
        cc.eventManager.dispatchEvent(new cc.EventKeyboard(k,e.type==='keydown'));
        e.preventDefault();
      }
    }
    window.addEventListener('keydown',keys,true);
    window.addEventListener('keyup',keys,true);
    window.addEventListener('blur',()=>{if(started&&program.rest) program.rest();});
    window.addEventListener('resize',measure);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&program.rest)program.rest();});
    board.addEventListener('contextmenu',e=>e.preventDefault());
    const rootConfig={id:'kitchen',width:1200,height:675,renderMode:1,modules:['core'],jsList:[],
      debugMode:0,showFPS:false,registerSystemEvent:true,frameRate:60};
    cc.game.run(rootConfig,()=>{
      cc.view.enableRetina(false);
      cc.view.enableAutoFullScreen(false);
      const Kitchen=cc.Layer.extend({
        update:function(delta){if(started)program.frame(Math.max(0,Math.min(.1,delta)));}
      });
      const scene=new cc.Scene(),layer=new Kitchen();
      layer.kitchenPart='kitchen';scene.addChild(layer,1);
      layer.scheduleUpdate();
      const input=cc.eventManager;
      input.addListener({
        event:cc.EventListener.KEYBOARD,
        onKeyPressed:code=>{if(started)program.key(code,true);},
        onKeyReleased:code=>{if(started)program.key(code,false);}
      },layer);
      input.addListener({
        event:cc.EventListener.TOUCH_ONE_BY_ONE,swallowTouches:true,
        onTouchBegan:t=>{if(!started)return false;program.touch(translate(t),true,span);return true;},
        onTouchEnded:t=>{if(started)program.touch(translate(t),false,span);},
        onTouchCancelled:t=>{if(started)program.touch(translate(t),false,span);}
      },layer);
      if(program.pad)input.addListener({
        event:cc.EventListener.CUSTOM,eventName:buttonEvent,
        callback:e=>{if(started)program.pad(e.getUserData());}
      },layer);
      cc.director.runScene(scene);
      board.setAttribute('tabindex','0');
      measure();
      program.start({
        scene,layer,board,span,
        command:data=>input.dispatchCustomEvent(buttonEvent,data)
      });
      if('ResizeObserver' in host) {
        const watcher=new ResizeObserver(measure);
        watcher.observe(port);
      }
      started=true;document.body.dataset.engine='live';
    });
  }
  host.KitchenStudio=Object.freeze({W,H,scale,paint,texture,locate,folder,sprite,build});
})(window);
