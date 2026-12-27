(function(root, build) {
  const api = build();
  if (typeof module === 'object') module.exports = api;
  else root.BossCore = api;
})(globalThis, function() {
  'use strict';
  const SLACK_MODES = [
    ['phone','刷视频',1], ['spicy','偷吃辣条',1.3], ['gamepad','带薪开黑',1.7],
    ['sleepmask','带薪午睡',2.2], ['fanmilk','冰爽飞升',3]
  ].map(([id,name,mult], i) => ({id,name,mult,minHoldMs:i*2200}));
  const SHIFTS = [
    ['09:00',100,3000,800,0,2600,4200,'新手报到'],
    ['10:30',150,2900,720,.10,2500,4000,'上午划水'],
    ['12:00',210,2800,650,.22,2400,3800,'午休偷摸'],
    ['13:30',280,2700,600,.30,2300,3600,'午后犯困'],
    ['15:00',360,2600,540,.36,2200,3400,'下午茶'],
    ['16:30',450,2500,480,.42,2100,3200,'临近下班']
  ].map(([clock,energyGoal,warnMs,redWindowMs,fakeChance,lo,hi,name],idx)=>
    ({idx,clock,energyGoal,warnMs,redWindowMs,fakeChance,gapMs:[lo,hi],name}));
  const VICTORY_CLOCK = '18:00', CLUTCH_BONUS = 300, FAKE_BRAVE_BONUS = 80;
  const TIMING = {energyPerSec:16,scorePerSec:12,transitionMs:900,endlessStepMs:20000};
  const CAUGHT_LINES = [
    '你敲的是空气吧？','公司招你来，是给手机充电的？','你这手速，写周报怎么不用？','吃得这么香，给我留根辣条？',
    '你的工作，主打一个已读不回。','椅子都比你有上进心。','你这份松弛感，财务会帮你扣掉。','下次摸鱼，记得给我也搬把椅子。'
  ].map((line,id)=>({id,stamp:['扣光全勤','喜提大礼包','社死现场'][id%3],line}));
  const BADGES = [
    ['first','初犯摸鱼','第一次按住屏幕'],['spicy','无辣不欢','解锁辣条'],['gamepad','带薪开黑','解锁手柄'],
    ['sleepmask','带薪午睡','解锁眼罩'],['fanmilk','冰爽飞升','解锁奶茶和风扇'],['clutch','极限求生','红灯亮后松手'],
    ['brave','稳如老狗','识破一次假动作'],['five','五连求生','连击达到 5 次'],['win','准点下班','坚持到 18:00'],['overtime','加班狂魔','无尽加班达到 1000 分']
  ].map(([id,name,desc])=>({id,name,desc}));
  const slackModeIndexAt = ms => Math.min(4, Math.max(0, Math.floor(ms/2200)));
  const slackModeAt = ms => SLACK_MODES[slackModeIndexAt(ms)];
  const comboMult = n => 1+.1*Math.max(0, Math.min(n,10));
  const salaryFor = (score, cleared=0) => Math.floor(score/10)+cleared*88;
  const RATINGS = [['S',2000,6,'带薪摸鱼宗师'],['A',1000,4,'职场老油条'],['B',400,2,'资深划水员'],['C',0,0,'实习生']];
  function ratingFor(score, cleared=0, mode='career') {
    const [grade,,,title] = RATINGS.find(([,points,count])=>score>=points || (mode==='career' && cleared>=count));
    return {grade,title};
  }
  function difficulty(index,opts={}) {
    if (opts.mode!=='endless' && !opts.endless) return SHIFTS[Math.min(index,5)];
    const n = Math.floor((opts.elapsedMs??opts.survivalMs??0)/TIMING.endlessStepMs);
    return {...SHIFTS[0], warnMs: Math.max(1800,3000-80*n), redWindowMs:Math.max(360,800-30*n),fakeChance: Math.min(.45,n*.05)};
  }
  function rollVisit(rng,shiftIndex=0,opts={}) {
    const {warnMs,redWindowMs,fakeChance,gapMs:[lo,hi]} = difficulty(shiftIndex,opts);
    const kind = rng()<fakeChance ? (rng()<.5?'bluff':'passby'):'real';
    return {kind,warnMs,redWindowMs,gapMs:Math.min(hi,lo+Math.floor(rng()*(hi-lo+1)))};
  }
  const alarmLevel = p=>p<.5?'green':p<.8?'yellow':'orange';
  function evaluateRed({isSlacking,redElapsedMs,redWindowMs}) {
    if (redElapsedMs<0 || (!isSlacking && redElapsedMs>=redWindowMs)) return 'safe';
    if (!isSlacking) return 'clutch';
    return redElapsedMs<redWindowMs?'pending':'caught';
  }
  function evaluateBadges(s) {
    const ms = Math.max(s.holdMs||0,s.maxHoldMs||0);
    const checks = [s.holding||ms>0,ms>=2200,ms>=4400,ms>=6600,ms>=8800,s.clutches,s.braves,
      Math.max(s.combo||0,s.maxCombo||0)>=5,s.status==='victory',s.mode==='endless'&&s.score>=1000];
    return BADGES.filter((b,i)=>checks[i]).map(b=>b.id);
  }
  function createStore(storage) {
    const defaults = {bestScore:0,maxCombo:0,maxHoldMs:0,badges:[],caught:[],muted:false,tutorial:false,lastMode:'career',day:'',deaths:0};
    const data = {...defaults};
    for (const key in data) {
      try {
        const v=JSON.parse(storage.getItem('boss3.'+key));
        if (Array.isArray(data[key])) {
          if(Array.isArray(v)) data[key]=[...new Set(v.filter(id=>(key==='caught'?CAUGHT_LINES:BADGES).some(b=>b.id===id)))];
        } else if(typeof v===typeof data[key] && (typeof v!=='number'||(v>=0&&Number.isFinite(v)))) data[key]=v;
      } catch {}
    }
    const load=()=>({...data,badges:[...data.badges],caught:[...data.caught]});
    function save(values) {
      for(const key of Object.keys(values)) if(Object.hasOwn(defaults,key)) {
        data[key]=values[key];
        try { storage.setItem('boss3.'+key,JSON.stringify(values[key])); } catch {}
      }
      return load();
    }
    function recordRun(s) {
      return save({bestScore:Math.max(data.bestScore,Math.floor(s.score)),maxCombo:Math.max(data.maxCombo,s.maxCombo||0),
        maxHoldMs:Math.max(data.maxHoldMs,Math.floor(s.maxHoldMs||0)),lastMode:s.mode||'career',badges:[...new Set([...data.badges,...evaluateBadges(s)])]});
    }
    function addCaught(id, time=Date.now()) {
      const day=new Date(time).toDateString();
      return save({day,deaths:(data.day===day?data.deaths:0)+1,caught:[...new Set([...data.caught,id])]});
    }
    return {load,save,recordRun,addCaught,hasCaught:id=>data.caught.includes(id),toggleMute:()=>save({muted:!data.muted}).muted,
      isMuted:()=>data.muted,seenTutorial:()=>data.tutorial,markTutorialSeen:()=>save({tutorial:true})};
  }
  function createGame({rng=Math.random,storage,now=Date.now}={}) {
    const store=createStore(storage);
    let s, next, earned;
    function reset() {
      earned=new Set(store.load().badges);
      s={status:'idle',mode:'career',action:'working',holding:false,holdMs:0,maxHoldMs:0,slackMs:0,elapsedMs:0,
        shiftIndex:0,shiftsCleared:0,clock:'09:00',energy:0,energyGoal:100,score:0,salary:0,combo:0,maxCombo:0,
        threat:null,caughtInfo:null,events:[],transitionMs:0,gapMs:0,clutches:0,braves:0,modeId:'phone'};
    }
    reset();
    const emit=(type,details={})=>s.events.push({type,...details});
    const schedule=()=>{s.threat=null; next=rollVisit(rng,s.shiftIndex,s); s.gapMs=next.gapMs;};
    function start(mode='career') {
      reset(); s.status='playing'; s.mode=mode;
      if(mode==='endless') s.energyGoal=null;
      store.save({lastMode:mode}); schedule();
    }
    function update() {
      s.salary=salaryFor(s.score,s.shiftsCleared);
      const minutes=s.mode==='endless'?540+Math.floor(s.elapsedMs/1000):540+s.shiftIndex*90+Math.floor(90*s.energy/s.energyGoal);
      s.clock=s.status==='victory'?VICTORY_CLOCK:[Math.floor(minutes/60)%24,minutes%60].map(v=>String(v).padStart(2,'0')).join(':');
      for(const id of evaluateBadges(s)) if(!earned.has(id)) {
        earned.add(id); store.save({badges:[...earned]}); emit('badge',{badge:BADGES.find(b=>b.id===id)});
      }
    }
    function pressDown() {
      if(s.status!=='playing'||s.holding) return;
      s.action='slacking'; s.holding=true; update();
    }
    function comboUp(){ s.maxCombo=Math.max(s.maxCombo,++s.combo); }
    function pressUp() {
      if(s.status!=='playing'||!s.holding) return;
      s.holding=false; s.holdMs=0; s.action='working'; s.modeId='phone';
      const t=s.threat;
      if(t?.phase==='warn') t.early=true;
      if(t?.phase==='red' && evaluateRed({...t,isSlacking:false,redElapsedMs:t.elapsedMs})==='clutch') {
        s.score+=CLUTCH_BONUS; s.energy+=10; s.clutches++; comboUp(); emit('clutch',{bonus:CLUTCH_BONUS}); schedule(); checkShift();
      }
      update();
    }
    function forceVisit(kind='real') {
      if(s.status!=='playing'||s.transitionMs>0) return;
      const {warnMs,redWindowMs}=difficulty(s.shiftIndex,s);
      s.threat={kind,phase:'warn',elapsedMs:0,warnMs,redWindowMs}; emit('bossWarn',{kind});
    }
    function finish(status) {
      s.status=status; s.holding=false; s.action='working'; s.threat=null;
      if(status==='caught') {
        s.combo=0;
        const fresh=CAUGHT_LINES.filter(l=>!store.hasCaught(l.id));
        const pool=fresh.length?fresh:CAUGHT_LINES;
        s.caughtInfo=pool[Math.floor(rng()*pool.length)];
        s.deaths=store.addCaught(s.caughtInfo.id,now()).deaths;
      }
      update(); s.newRecord=Math.floor(s.score)>store.load().bestScore;
      store.recordRun(s); emit(status);
    }
    function checkShift() {
      if(s.mode!=='career'||s.energy<s.energyGoal-1e-8) return;
      s.shiftsCleared++;
      if(s.shiftsCleared===6){s.energy=s.energyGoal;finish('victory');return;}
      s.shiftIndex++; s.energy=0; s.energyGoal=SHIFTS[s.shiftIndex].energyGoal;
      s.transitionMs=TIMING.transitionMs; schedule(); emit('shiftClear',{clock:SHIFTS[s.shiftIndex].clock});
    }
    function resolve(t) {
      if(t.phase==='warn') {
        if(t.kind==='real') {
          t.phase='red'; t.elapsedMs=0; emit('bossRed');
        } else {
          emit('fakeReveal',{kind:t.kind,brave:s.holding});
          if(s.holding){s.score+=FAKE_BRAVE_BONUS; s.braves++; comboUp(); emit('fakeBrave',{bonus:FAKE_BRAVE_BONUS});}
          schedule();
        }
      } else if(evaluateRed({...t,isSlacking:s.holding,redElapsedMs:t.redWindowMs})==='caught') finish('caught');
      else {if(!t.early) comboUp(); emit('safe'); schedule();}
    }
    // 在每个玩法边界切分时间，长帧与多次短帧使用相同的倍率和判定顺序。
    function tick(dt) {
      if(!Number.isFinite(dt)) return;
      while(dt>1e-8 && s.status==='playing') {
        if(s.transitionMs>0){const d=Math.min(dt,s.transitionMs); s.transitionMs-=d;dt-=d;continue;}
        const t=s.threat, limit=t?(t.phase==='warn'?t.warnMs:t.redWindowMs):0;
        const i=slackModeIndexAt(s.holdMs), rate=SLACK_MODES[i].mult;
        const levelAt=SLACK_MODES[i+1]?.minHoldMs??Infinity;
        let d=Math.min(dt,t?limit-t.elapsedMs:s.gapMs);
        if(s.holding) {
          d=Math.min(d,levelAt-s.holdMs);
          if(s.energyGoal) d=Math.min(d,Math.max(0,(s.energyGoal-s.energy)*1000/(16*rate)));
          s.energy+=TIMING.energyPerSec*rate*d/1000;
          s.score+=TIMING.scorePerSec*rate*comboMult(s.combo)*d/1000;
          s.holdMs+=d;s.slackMs+=d;s.maxHoldMs=Math.max(s.maxHoldMs,s.holdMs);
          if(s.holdMs>=levelAt-1e-8){s.holdMs=levelAt;s.modeId=SLACK_MODES[i+1].id;emit('modeUp',{mode:SLACK_MODES[i+1]});}
        }
        s.elapsedMs+=d; dt-=d;
        if(s.mode==='endless') s.shiftIndex=Math.floor(s.elapsedMs/TIMING.endlessStepMs);
        if(t){t.elapsedMs+=d; if(t.elapsedMs>=limit-1e-8) resolve(t);}
        else {s.gapMs-=d;if(s.gapMs<=1e-8)forceVisit(next.kind);}
        if(s.status==='playing') checkShift();
        update();
      }
    }
    return {start,reset,tick,pressDown,pressUp,forceVisit,getState:()=>s,drainEvents:()=>s.events.splice(0),store};
  }
  return {SLACK_MODES,SHIFTS,VICTORY_CLOCK,CLUTCH_BONUS,FAKE_BRAVE_BONUS,CAUGHT_LINES,BADGES,TIMING,RATINGS,
    slackModeIndexAt,slackModeAt,comboMult,salaryFor,ratingFor,difficulty,rollVisit,alarmLevel,evaluateRed,evaluateBadges,createStore,createGame};
});
