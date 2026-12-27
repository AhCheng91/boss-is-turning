(function(root,build){
  const api=build();
  if(typeof module==='object')module.exports=api;
  else root.BossAudio=api;
})(globalThis,function(){
  'use strict';
  function createAudioEngine({ctxFactory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),storage}={}){
    let ctx,master,ready=false,muted=false;
    try{muted=storage.getItem('boss3.muted')==='true'}catch{}
    function setMuted(b){
      muted=!!b;
      if(master)master.gain.value=muted?0:.72;
      try{storage.setItem('boss3.muted',String(muted))}catch{}
      return muted;
    }
    function unlock(){
      try{
        if(ready && (!ctx.state||ctx.state==='running'))return false;
        ctx??=ctxFactory();
        ctx.resume()?.catch?.(()=>{});
        const silent=ctx.createBufferSource();silent.buffer=ctx.createBuffer(1,1,22050);
        silent.connect(ctx.destination);silent.start(0);
        if(!master){master=ctx.createGain();master.gain.value=muted?0:.72;master.connect(ctx.destination)}
        ready=true;play('startDing');return true;
      }catch{return false}
    }
    function voice(src,duration,volume,delay,attack=.006){
      const time=ctx.currentTime+delay, gain=ctx.createGain();
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.linearRampToValueAtTime(volume,time+attack);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      src.connect(gain);gain.connect(master);src.start(time);src.stop(time+duration+.01);
    }
    function tone(hz,duration,volume,delay=0,type='sine',to=hz){
      const o=ctx.createOscillator();o.type=type;
      o.frequency.setValueAtTime(hz,ctx.currentTime+delay);
      o.frequency.exponentialRampToValueAtTime(to,ctx.currentTime+delay+duration*.85);
      voice(o,duration,volume,delay);
    }
    function noise(duration,volume,delay=0,attack=.002){
      const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),arr=b.getChannelData(0);
      for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1);
      const src=ctx.createBufferSource();src.buffer=b;voice(src,duration,volume,delay,attack);
    }
    const ding=(f,d=0,len=.45)=>{tone(f,len,.18,d);tone(f*2.01,len*.55,.055,d);tone(f*3.02,len*.26,.025,d)};
    const thud=(d=0,v=.5)=>{tone(155,.37,v,d,'sine',42);noise(.12,v*.22,d)};
    const horn=notes=>notes.forEach((f,i)=>{tone(f,.4,.19,i*.108,'triangle');tone(f*1.5,.32,.063,i*.108)});
    const sounds={
      startDing(){ding(1046)},
      keyClick(){noise(.038,.054);tone(1800+Math.random()*740,.034,.05,0,'triangle',610);tone(340,.042,.052,.016,'triangle',160)},
      modeSound(id){
        if(id==='phone'){ding(830,0,.23);ding(1250,.095,.3)}
        if(id==='spicy'){noise(.08,.24);noise(.085,.16,.072);noise(.45,.072,.14,.12);tone(480,.2,.07,0,'triangle',120)}
        if(id==='gamepad')[784,1046,1568].forEach((f,i)=>ding(f,i*.075,.26));
        if(id==='sleepmask'){tone(230,.86,.18,0,'triangle',62);noise(.7,.048,0,.17)}
        if(id==='fanmilk')[335,500,290,590,375].forEach((f,i)=>tone(f,.128,.2,i*.09,'sine',f*2.6));
      },
      footstep(){thud(0,.35)},
      heartbeat(level=0){tone(94,.21,.42,0,'sine',53);tone(106,.17,.29,.17-.08*level,'sine',54)},
      alarmRiser(){tone(270,.52,.23,0,'triangle',960);tone(355,.37,.125,.16,'triangle',1150)},
      clutchDing(){ding(1318,0,1.4);ding(1976,.06,.96)},
      fakeTrombone(){[415,350,260,207].forEach((f,i)=>tone(f,.28,.24,i*.11,'triangle',f*.78))},
      caughtSfx(){tone(720,1.1,.31,0,'triangle',74);tone(566,.91,.069,0,'sawtooth',59);thud();thud(.52,.72);thud(.64,.38)},
      shiftClearFanfare(){horn([523,659,784,1046])},
      victoryFanfare(){horn([587,740,880,1175,988,1175,1480,1760]);ding(1175,.86,1.4)}
    };
    function play(name,arg){if(!ready||muted)return;try{sounds[name]?.(arg)}catch{}}
    return {unlock,setMuted,isMuted:()=>muted,toggle:()=>setMuted(!muted),play};
  }
  return {createAudioEngine};
});
