import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../core.js';
const memory=()=>{let data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
function setup(mode='endless',storage=memory(),rng=()=>.8){
  const g=C.createGame({rng,storage,now:()=>1000});g.start(mode);return {...g,s:g.getState(),events:()=>g.drainEvents().map(e=>e.type)};
}
for(const [i,[id,mult]] of [['phone',1],['spicy',1.3],['gamepad',1.7],['sleepmask',2.2],['fanmilk',3]].entries()){
  test('阈值 '+id,()=>{const ms=i*2200;assert.equal(C.slackModeIndexAt(ms-1),Math.max(0,i-1));assert.deepEqual(C.slackModeAt(ms),{id,minHoldMs:ms,mult,name:C.SLACK_MODES[i].name})});
  test('倍率 '+id,()=>{const g=setup();g.pressDown();g.s.gapMs=30000;g.tick(i*2200);const {score,energy}=g.s;g.tick(1000);assert.equal(g.s.modeId,id);assert.ok(Math.abs(g.s.score-score-12*mult)<1e-6);assert.ok(Math.abs(g.s.energy-energy-16*mult)<1e-6);assert.equal(g.events().filter(t=>t==='modeUp').length,i)});
}
for(const [i,[clock,energyGoal,warnMs,redWindowMs,fakeChance,lo,hi]] of [
 ['09:00',100,3000,800,0,2600,4200],['10:30',150,2900,720,.1,2500,4000],['12:00',210,2800,650,.22,2400,3800],['13:30',280,2700,600,.3,2300,3600],['15:00',360,2600,540,.36,2200,3400],['16:30',450,2500,480,.42,2100,3200]
].entries())test('班次 '+clock,()=>{assert.deepEqual(C.SHIFTS[i],{idx:i,name:C.SHIFTS[i].name,clock,energyGoal,warnMs,redWindowMs,fakeChance,gapMs:[lo,hi]});const visit=C.rollVisit(()=>0,i);assert.equal(visit.gapMs,lo);assert.equal(visit.kind,i?'bluff':'real');assert.equal(C.rollVisit(()=>.99999,i).gapMs,hi)});
for(const [p,level] of [[0,'green'],[.499,'green'],[.5,'yellow'],[.799,'yellow'],[.8,'orange'],[1,'orange']])test('预警 '+p,()=>assert.equal(C.alarmLevel(p),level));
for(const [isSlacking,redElapsedMs,out] of [[false,-1,'safe'],[false,0,'clutch'],[true,799,'pending'],[false,799,'clutch'],[true,800,'caught'],[false,800,'safe']])test('红灯 '+out+redElapsedMs,()=>assert.equal(C.evaluateRed({isSlacking,redElapsedMs,redWindowMs:800}),out));
test('首次状态和重置',()=>{const g=C.createGame({rng:()=>0});assert.equal(g.getState().status,'idle');g.start();g.pressDown();g.reset();assert.equal(g.getState().holding,false);assert.deepEqual(g.drainEvents(),[])});
test('工作不涨能量',()=>{const g=setup('career');g.tick(1200);assert.equal(g.s.energy,0);assert.equal(g.s.score,0)});
test('松手复位与总时长',()=>{const g=setup();g.pressDown();g.tick(2300);g.pressDown();g.tick(200);g.pressUp();assert.equal(g.s.action,'working');assert.equal(g.s.holdMs,0);g.tick(50);g.pressDown();g.tick(100);assert.equal(g.s.modeId,'phone');assert.equal(g.s.slackMs,2600);assert.equal(g.s.maxHoldMs,2500)});
test('班内时钟',()=>{const g=setup('career');g.pressDown();g.tick(1250);assert.equal(g.s.clock,'09:18');assert.equal(g.s.salary,1)});
test('升班并暂停',()=>{const g=setup('career');g.pressDown();g.tick(5300);assert.equal(g.s.shiftIndex,1);assert.equal(g.s.clock,'10:30');assert.equal(g.s.energy,0);assert.equal(g.s.threat,null);assert.ok(g.events().includes('shiftClear'));g.tick(g.s.transitionMs);assert.equal(g.s.energy,0);g.tick(1000);assert.ok(g.s.energy>0)});
test('不作弊完整通关',()=>{const g=setup('career');for(let i=0;i<3000&&g.s.status==='playing';i++){if(g.s.threat?.phase==='red')g.pressUp();else g.pressDown();g.tick(100)}assert.equal(g.s.status,'victory');assert.equal(g.s.shiftsCleared,6);assert.equal(g.s.clock,'18:00');assert.equal(g.s.salary,Math.floor(g.s.score/10)+528);assert.ok(g.events().includes('victory'));assert.ok(g.store.load().badges.includes('win'))});
test('预警与红灯的准确开始时刻',()=>{const g=setup();g.tick(g.s.gapMs);assert.equal(g.s.threat.phase,'warn');g.tick(2999);assert.equal(g.s.threat.elapsedMs,2999);g.tick(1);assert.equal(g.s.threat.phase,'red');assert.deepEqual(g.events(),['bossWarn','bossRed'])});
test('预警期松手',()=>{const g=setup();g.forceVisit();g.pressDown();g.tick(2999);g.pressUp();const score=g.s.score;g.tick(801);assert.equal(g.s.status,'playing');assert.equal(g.s.score,score);assert.equal(g.s.combo,0);assert.equal(g.s.threat,null)});
test('最后一毫秒求生',()=>{const g=setup('career');g.forceVisit();g.pressDown();g.tick(3799);const {score,energy}=g.s;g.pressUp();g.pressUp();assert.equal(g.s.score,score+300);assert.equal(g.s.energy,energy+10);assert.equal(g.s.combo,1);assert.ok(g.events().includes('clutch'));assert.equal(g.s.threat,null);assert.ok(g.store.load().badges.includes('clutch'))});
test('超时后立即停表',()=>{const g=setup();g.pressDown();g.forceVisit();g.tick(5000);assert.equal(g.s.status,'caught');assert.equal(g.s.slackMs,3800);const score=g.s.score;g.tick(9000);assert.equal(g.s.score,score);assert.equal(g.s.combo,0);assert.equal(g.s.deaths,1);assert.ok(g.store.hasCaught(g.s.caughtInfo.id))});
test('随机数辨别真假',()=>{let seq=[.2,.7,.1];assert.equal(C.rollVisit(()=>seq.shift(),2).kind,'passby');assert.equal(C.rollVisit(()=>.22,2).kind,'real')});
for(const kind of ['passby','bluff']){
 test('不松手 '+kind,()=>{const g=setup();g.pressDown();g.forceVisit(kind);g.tick(3000);assert.equal(g.s.status,'playing');assert.ok(Math.abs(g.s.score-80-2.2*12-.8*15.6)<1e-6);assert.equal(g.s.combo,1);assert.ok(g.events().includes('fakeBrave'));assert.equal(g.s.threat,null)});
 test('松手无罚 '+kind,()=>{const g=setup();g.s.combo=3;g.forceVisit(kind);g.pressDown();g.tick(100);g.pressUp();const score=g.s.score;g.tick(2900);assert.equal(g.s.score,score);assert.equal(g.s.combo,3);assert.ok(g.events().includes('fakeReveal'));assert.equal(g.s.status,'playing')});
}
test('连击加分封顶',()=>{assert.equal(C.comboMult(0),1);assert.equal(C.comboMult(5),1.5);assert.equal(C.comboMult(20),2);const g=setup();g.s.combo=20;g.pressDown();g.tick(1000);assert.equal(g.s.score,24)});
test('加班每 20 秒提高难度',()=>{const g=setup();g.tick(20000);assert.equal(g.s.shiftIndex,1);g.forceVisit();assert.equal(g.s.threat.warnMs,2920);assert.equal(g.s.threat.redWindowMs,770);assert.equal(g.s.energyGoal,null)});
test('加班难度封顶',()=>{const d=C.difficulty(0,{mode:'endless',elapsedMs:900000});assert.equal(d.fakeChance,.45);assert.equal(d.redWindowMs,360);assert.equal(d.warnMs,1800)});
test('薪水取整',()=>assert.equal(C.salaryFor(199.9,3),283));
test('评级分界',()=>{assert.deepEqual([399,400,1000,2000].map(s=>C.ratingFor(s).grade),['C','B','A','S']);assert.equal(C.ratingFor(0,6).grade,'S');assert.equal(C.ratingFor(0,6,'endless').grade,'C')});
test('成就覆盖',()=>{assert.ok(C.BADGES.length>=8);assert.equal(C.evaluateBadges({mode:'endless',score:1000,maxCombo:5,maxHoldMs:9000,clutches:1,braves:1}).length,9)});
test('社死图鉴与日期',()=>{const store=C.createStore(memory());assert.ok(C.CAUGHT_LINES.length>=8);store.addCaught(0,1000);assert.equal(store.addCaught(0,2000).deaths,2);assert.equal(store.addCaught(1,90000000).deaths,1);assert.deepEqual(store.load().caught,[0,1])});
test('存档往返',()=>{const m=memory(),g=setup('endless',m);g.store.markTutorialSeen();g.store.toggleMute();g.pressDown();g.forceVisit();g.tick(3800);const store=C.createStore(m);assert.equal(store.load().maxHoldMs,3800);assert.equal(store.load().bestScore,Math.floor(g.s.score));assert.ok(store.isMuted());assert.ok(store.seenTutorial());assert.equal(store.load().lastMode,'endless')});
test('存储不可用',()=>{const fail=()=>{throw Error()};const g=setup('career',{getItem:fail,setItem:fail});g.pressDown();g.forceVisit();g.tick(3800);assert.equal(g.s.status,'caught');assert.ok(g.store.load().bestScore)});
test('损坏存档',()=>{const m=memory();m.setItem('boss3.badges','[false]');m.setItem('boss3.bestScore','oops');const d=C.createStore(m).load();assert.deepEqual(d.badges,[]);assert.equal(d.bestScore,0)});
