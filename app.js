(()=>{
'use strict';
const $=id=>document.getElementById(id), C=BossCore;
let storage;try{storage=window.localStorage}catch{}
const game=C.createGame({storage}),store=game.store,state=game.getState;
const audio=BossAudio.createAudioEngine({storage}),play=audio.play;
const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false}),art=OfficeArt(ctx);
const seconds=ms=>(Math.floor(ms/100)/10).toFixed(1)+'秒';
let paused=false,frozen=false,pointer=null,previous=0,fx,scale=1,lastUnlock=-1000;
function clearFX(){
 fx={time:0,age:0,slack:0,mode:'phone',particles:[],labels:[],flash:0,slow:0,boost:0,shakeX:0,shakeY:0,
   key:0,spawn:0,pulse:0,step:0,displayScore:0,toast:0,history:[],reveal:null};
 $('toast').hidden=true;
}
function resize(){
 const w=$('frame').clientWidth,h=$('frame').clientHeight;
 const css=getComputedStyle(document.documentElement);
 const top=parseFloat(css.getPropertyValue('--safeTop'))||0,bottom=parseFloat(css.getPropertyValue('--safeBottom'))||0;
 scale=Math.min(w/390,(h-top-bottom)/844);
 $('stage').style.transform='translate(-50%,-50%) translateY('+((top-bottom)/2)+'px) scale('+scale+')';
 const density=devicePixelRatio*scale;
 canvas.width=Math.round(570*density);canvas.height=Math.round(1104*density);
 ctx.setTransform(density,0,0,density,90*density,130*density);draw();
}
function muteIcon(){
 $('mute').classList.toggle('off',audio.isMuted());$('mute').setAttribute('aria-pressed',String(audio.isMuted()));
}
function unlock(){if(audio.unlock())lastUnlock=performance.now()}
for(const name of ['pointerdown','touchstart','click'])document.addEventListener(name,unlock,{capture:true,passive:false});
$('mute').onclick=()=>{const b=audio.toggle();store.save({muted:b});muteIcon();if(!b)play('startDing')};
function display(id){
 for(const key of ['home','hud','result'])$(key).hidden=id!==key;
 $('nav').hidden=id==='result';$('restart').hidden=id!=='hud';
 $('dialog').hidden=$('preview').hidden=true;pointer=null;paused=false;
}
function showHome(){
 game.reset();clearFX();display('home');const d=store.load();
 $('awards').textContent='徽章 '+d.badges.length+'/'+C.BADGES.length+'  ›';
 $('bests').innerHTML=[['最高得分',d.bestScore],['最高连击','×'+d.maxCombo],['最长摸鱼',seconds(d.maxHoldMs)]].map(([k,v])=>'<span><b>'+v+'</b>'+k+'</span>').join('');
 $('endless').classList.toggle('last',d.lastMode==='endless');
 draw();
}
function start(mode='career',manual=false){
 unlock();if(performance.now()-lastUnlock>280)play('startDing');
 game.start(mode);clearFX();display('hud');draw();
 if(!manual&&!store.seenTutorial())tutorial();
}
$('start').onclick=()=>start();$('endless').onclick=()=>start('endless');
$('again').onclick=$('restart').onclick=()=>start(state().mode);$('back').onclick=showHome;
function modal(title,html,action){
 up();paused=true;$('panelTitle').textContent=title;$('panel').innerHTML=html;
 $('dismiss').textContent=action;$('dialog').hidden=false;
}
const lessons=[
 ['按住屏幕，疯狂摸鱼','越久姿势越疯，最高 3 倍得分','M10 20V10a3 3 0 0 1 6 0v9h11q6 0 6 7l-3 12H15L4 25q-2 -6 6 -1ZM22 4h14L29 14Z'],
 ['松开手指，假装工作','敲起键盘，老板来了也不慌','M3 11H39V33H3ZM9 17h2m5 0h2m5 0h2m5 0h2M9 22h2m5 0h2m5 0h2m5 0h2M13 27h17'],
 ['红灯亮！老板在看你','倒计时归零就松手，别被抓包','M6 32H36V37H6ZM10 32V20a11 11 0 0 1 22 0v12ZM21 2v4M4 7l4 4M38 7l-4 4'],
 ['极限求生，额外 +300','红灯亮后及时松手，能量再加 10','M21 3L27 14L40 17L31 26L33 39L21 33L9 39L11 26L2 17L15 14Z']
];
function tutorial(){
 store.markTutorialSeen();modal('摸鱼生存指南',lessons.map(([title,hint,path],i)=>'<p><svg viewBox="0 0 42 42"><path fill="'+['#ffbe74','#8be6c3','#ff5942','#ffcd31'][i]+'" d="'+path+'"/></svg><span><strong>'+(i+1)+'. '+title+'</strong>'+hint+'</span></p>').join(''),state().status==='idle'?'知道了':'知道了，开摸！');
}
$('help').onclick=tutorial;
$('records').onclick=()=>{
 const d=store.load();modal('成就徽章 '+d.badges.length+'/'+C.BADGES.length,'<div class="grid">'+C.BADGES.map(b=>'<span class="'+(d.badges.includes(b.id)?'earned':'')+'"><b>'+b.name+'</b>'+b.desc+'</span>').join('')+'</div><h3>社死图鉴 '+d.caught.length+'/8</h3>'+C.CAUGHT_LINES.map(l=>'<li>'+(store.hasCaught(l.id)?l.line:'未收录')+'</li>').join(''),'返回首页');
};
$('dismiss').onclick=()=>{paused=false;$('dialog').hidden=true};
function report(){
 const s=state(),win=s.status==='victory',end=s.mode==='endless';
 display('result');fx.age=0;fx.labels=[];fx.particles=[];fx.toast=0;
 $('result').classList.toggle('win',win);$('stamp').textContent=win?'准点下班！':'当场抓包';
 $('substamp').textContent=win?'全勤到手':s.caughtInfo.stamp;
 $('line').textContent=win?'18:00，今天一秒都不多干！':'老板：'+s.caughtInfo.line;
 $('line').style.fontSize=$('line').textContent.length>17?'14px':'16px';
 const rank=C.ratingFor(s.score,s.shiftsCleared,s.mode);
 $('summary').innerHTML='<span><b>'+Math.floor(s.score)+'</b>得分'+(s.newRecord?' · 新纪录！':'')+'</span><span><b>¥'+s.salary+'</b>薪水</span><span><strong>'+rank.grade+'</strong>'+rank.title+'</span>';
 $('stats').innerHTML=[['摸鱼时长',seconds(s.slackMs)],['最长连续',seconds(s.maxHoldMs)],['求生连击','×'+s.maxCombo],['撑到',s.clock]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('');
 $('collection').textContent=win?'六班全过 · 准点下班徽章已解锁':(end?'加班结束…  ':'')+'今日第 '+s.deaths+' 次社死  ·  社死图鉴 '+store.load().caught.length+'/8';
 $('share').textContent=win?'生成下班战绩图':'生成社死战绩图';
 if(win)for(let i=0;i<95;i++)spawn('paper',Math.random()*410,-Math.random()*530,5+Math.random()*4,colors[i%5],null,0,130+Math.random()*90,4,45);
}
$('share').onclick=()=>{
 const card=document.createElement('canvas');card.width=1080;card.height=1920;
 OfficeArt(card.getContext('2d')).poster(state());$('poster').getContext('2d').drawImage(card,0,0);$('save').href=card.toDataURL('image/png');$('preview').hidden=false;
};
$('close').onclick=()=>{$('preview').hidden=true};
const colors=['#ff6076','#ffcd31','#71f4cf','#ff8c31','#fff7a4'];
function spawn(k,x,y,r,color,v,dx,dy,life=1,g=0){
 fx.particles.push({k,x,y,r,color,v,dx,dy,life,g,a:Math.random()*.5-.25});
}
function burst(x,y,n=22){for(let i=0;i<n;i++){const a=i*6.28/n,pace=120+Math.random()*210;spawn('star',x,y,4+Math.random()*6,colors[i%5],null,Math.cos(a)*pace,Math.sin(a)*pace,.86,120)}}
function label(v,y=361,r=26,color='#ffdc36',life=1.35){
 fx.labels=fx.labels.filter(o=>Math.abs(o.y-y)>33);fx.labels.push({v,y,r,color,life,age:0});
}
function particles(s){
 const random=Math.random,i=random()>.5?1:-1,n=random();
 if(!s.holding){spawn('paper',192+i*random()*72,642,2+n*3,'#fff180',null,random()*70-35,-140,.36,310);return}
 switch(s.modeId){
 case 'phone':spawn(n<.45?'heart':n<.8?'video':'text',124,577,n<.8?7+random()*5:16,colors[Math.floor(random()*4)],'哈哈哈',i*(48+random()*65),-156-random()*68,1.4);break;
 case 'spicy':for(let j=0;j<3;j++)spawn(j===0?'oil':'paper',j?111:246,j?569:545,2+random()*3.7,j===2?'#ffda39':j?'#f3220e':'#ff560d',null,(j?i:1)*(95+random()*190),-45-random()*205,.8,530);break;
 case 'gamepad':spawn(n>.5?'coin':'text',195+i*80,564,n>.5?10:21,goldColor,n>.25?'♪':'+200',i*66,-170-random()*100,1.1);break;
 case 'sleepmask':spawn('text',235,470,17+random()*16,'#f7f6ff','Zzz',60,-128,1.6);break;
 case 'fanmilk':spawn('oil',258,575,3+random()*3,i>0?'#542433':'#fff2ce',null,i*(30+random()*72),-174,1,110);break;
 }
}
const goldColor='#ffdf37';
function events(){
 for(const e of game.drainEvents()){
  fx.history.push(e.type);if(fx.history.length>100)fx.history.shift();
  switch(e.type){
   case 'modeUp':fx.mode=e.mode.id;fx.particles=[];fx.boost=.13;fx.flash=.38;burst(185,540);play('modeSound',fx.mode);label('摸鱼升级：'+e.mode.name,365,24);break;
   case 'bossWarn':fx.pulse=fx.step=0;break;
   case 'bossRed':play('alarmRiser');fx.labels=[];break;
   case 'fakeReveal':fx.reveal={kind:e.kind,progress:0};play('fakeTrombone');label(e.brave?(e.kind==='bluff'?'虚晃一枪！虚惊一场':'端咖啡路过'):'虚惊一场…',351,25,'#fff7cd');break;
   case 'fakeBrave':label('稳如老狗！+80',400,27);burst(212,385);break;
   case 'clutch':fx.slow=1;fx.flash=.76;burst(197,382,43);label('极限求生! +300',385,38,goldColor,1.5);play('clutchDing');break;
   case 'badge':fx.toast=1800;$('toast').textContent='解锁徽章 · '+e.badge.name;break;
   case 'shiftClear':label('升职加薪！下一站 '+e.clock,278,23,'#adffcb',1.1);burst(195,259);play('shiftClearFanfare');break;
   case 'caught':play('caughtSfx');report();break;
   case 'victory':play('victoryFanfare');report();break;
  }
 }
}
function step(real,manual=false){
 if(paused)return;
 const dt=manual?real:real*(fx.slow>0?.25:1),d=dt/1000;
 fx.time+=dt;fx.age+=real;fx.slow=Math.max(0,fx.slow-real/500);fx.flash=Math.max(0,fx.flash-real/245);fx.boost=Math.max(0,fx.boost-d*.52);
 fx.toast-=real;fx.spawn-=dt;fx.key-=dt;fx.pulse-=dt;fx.step-=dt;
 game.tick(dt);events();const s=state(),t=s.threat;
 fx.slack=Math.max(0,Math.min(1,fx.slack+(s.holding?1:-1)*dt/115));
 if(fx.reveal&&(fx.reveal.progress+=d*(fx.reveal.kind==='passby'?.76:1.4))>1)fx.reveal=null;
 fx.displayScore+=(s.score-fx.displayScore)*Math.min(1,dt/78);if(s.score-fx.displayScore<1)fx.displayScore=s.score;
 let shake=0;
 if(s.status==='playing'){
  if(s.holding)fx.mode=s.modeId;
  if(fx.key<=0&&!s.holding&&!s.transitionMs){play('keyClick');fx.key=55+Math.random()*35}
  if(fx.spawn<=0&&!s.transitionMs){particles(s);fx.spawn=s.holding?({spicy:34,sleepmask:370,gamepad:112,phone:141,fanmilk:63})[s.modeId]:60}
  if(t){const p=t.elapsedMs/t.warnMs;
   if(t.phase==='red')shake=4.3;
   else if(p>=.75){
    if(t.kind==='real'&&p>=.8)shake=1.8;
    if(fx.pulse<=0){play('heartbeat',p);fx.pulse=450-950*(p-.75)}
    if(fx.step<=0){play('footstep');fx.step=383}
   }
  }
 }else if(s.status==='caught')shake=fx.age<300?10:fx.age>450&&fx.age<665?6:0;
 fx.shakeX=shake*Math.sin(fx.time*.13);fx.shakeY=shake*Math.cos(fx.time*.175);
 fx.particles=fx.particles.filter(o=>{o.x+=o.dx*d;o.y+=o.dy*d;o.dy+=o.g*d;if(o.k!=='text')o.a+=d*3;return(o.life-=d)>0});
 fx.labels=fx.labels.filter(o=>{o.age+=d;return(o.life-=d)>0});
}
function put(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=value}
function hud(s){
 put('clock',s.clock);put('shift',s.mode==='career'?C.SHIFTS[s.shiftIndex].name+' '+(s.shiftIndex+1)+'/6':'加班第 '+(s.shiftIndex+1)+' 段');
 const p=s.energyGoal?Math.floor(s.energy*100/s.energyGoal):Math.floor(s.elapsedMs%20000/200);
 $('bar').style.width=p+'%';$('bar').parentElement.style.translate=s.holding?Math.sin(fx.time*.05)+'px 0':'';
 put('percent',s.energyGoal?'摸鱼能量 '+p+'%':'加班进度 '+p+'% · 最长摸鱼 '+seconds(s.maxHoldMs));
 put('score',Math.floor(fx.displayScore));put('salary','¥'+s.salary);put('combo','连击 ×'+s.combo);put('high','最高 '+store.load().bestScore);
 const t=s.threat,red=t?.phase==='red',ratio=t?t.elapsedMs/(red?t.redWindowMs:t.warnMs):0;
 let level=red?'red':C.alarmLevel(ratio);if(t?.kind!=='real'&&level==='orange')level='yellow';
 $('alarm').className=level;$('ring').style.setProperty('--remain',(1-ratio)*100+'%');
 const value=!t?(s.transitionMs?'升职加薪！':'老板没在看'):(red?'老板正在看你！<small>'+((Math.ceil((t.redWindowMs-t.elapsedMs)/100))/10).toFixed(1)+' 秒</small>':'老板还有 <b>'+(Math.ceil((t.warnMs-t.elapsedMs)/100)/10).toFixed(1)+'</b> 秒转身');
 if($('alarmText').innerHTML!==value)$('alarmText').innerHTML=value;
 const m=C.slackModeAt(s.holdMs);
 const hint=s.holding?'<b>'+m.name+' ×'+m.mult.toFixed(1)+'</b> 松手装忙':red?'保持工作！':'<b>按住摸鱼</b> · 松手假装工作';
 if($('guide').innerHTML!==hint)$('guide').innerHTML=hint;
}
function draw(){
 const s=state();if(s.status==='playing')hud(s);
 $('toast').hidden=fx.toast<=0;art.frame(s,fx);
}
function down(){
 if(paused||state().status!=='playing'||state().holding)return;
 game.pressDown();fx.mode='phone';play('modeSound','phone');events();draw();
}
function up(){game.pressUp();events();draw()}
function release(e){if(pointer!==null&&(!e||pointer===e.pointerId)){pointer=null;up()}}
const frame=$('frame');
frame.addEventListener('pointerdown',e=>{
 if(e.button!==0||pointer!==null||paused||state().status!=='playing'||e.target.closest('button,a,.overlay'))return;
 e.preventDefault();pointer=e.pointerId;frame.setPointerCapture(pointer);down();
});
for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])frame.addEventListener(name,release);
window.addEventListener('blur',()=>release());document.addEventListener('visibilitychange',()=>{previous=0;if(document.hidden)release()});
document.addEventListener('contextmenu',e=>e.preventDefault());
function animate(t){if(!frozen&&!paused&&!document.hidden){step(Math.min(64,Math.max(0,t-(previous||t))));draw()}previous=t;requestAnimationFrame(animate)}
window.__boss3={state,start:mode=>start(mode,true),pressDown:down,pressUp:up,forceVisit(kind){game.forceVisit(kind);events();draw()},
 freeze(b=true){frozen=b},advance(ms){while(ms>0){const d=Math.min(16,ms);step(d,true);ms-=d}draw()},
 setHoldMs(ms){down();const s=state();s.holdMs=ms;s.maxHoldMs=Math.max(ms,s.maxHoldMs);fx.mode=s.modeId=C.slackModeAt(ms).id;fx.slack=1;draw()},
 effects:()=>fx,home:showHome};
muteIcon();showHome();resize();window.addEventListener('resize',resize);requestAnimationFrame(animate);
})();
