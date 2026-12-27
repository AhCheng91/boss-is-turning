import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {createAudioEngine}=createRequire(import.meta.url)('../audio.js');
function fixture(initial=false){
 const log=[],gains=[],data={'boss3.muted':String(initial)};
 const storage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 const source={start(){log.push('start')},stop(){},connect(){},frequency:param};
 const ctx={currentTime:0,sampleRate:22050,resume:()=>{log.push('resume')},createBufferSource:()=>({...source}),
 createBuffer:(n,l,r)=>{log.push([n,l,r]);return {getChannelData:()=>new Float32Array(l)}},
 createGain(){const g={gain:{...param},connect(){}};gains.push(g);return g},createOscillator(){log.push('osc');return {...source}}};
 return {...createAudioEngine({storage,ctxFactory:()=>ctx}),log,gains,data,ctx};
}
test('同步恢复并播放单采样再响铃',()=>{const a=fixture();a.unlock();assert.deepEqual(a.log.slice(0,4),['resume',[1,1,22050],'start','osc']);const n=a.log.length;a.unlock();assert.equal(a.log.length,n)});
test('静音解锁不创建振荡器',()=>{const a=fixture(true);a.unlock();a.play('caughtSfx');assert.equal(a.gains[0].gain.value,0);assert.ok(!a.log.includes('osc'))});
test('音量开关立即生效并持久化',()=>{const a=fixture();a.unlock();a.toggle();assert.ok(a.isMuted());assert.equal(a.data['boss3.muted'],'true');assert.equal(a.gains[0].gain.value,0);a.setMuted(false);assert.ok(a.gains[0].gain.value>0);assert.equal(a.data['boss3.muted'],'false')});
test('系统挂起后恢复',()=>{const a=fixture();a.unlock();a.ctx.state='suspended';a.unlock();assert.equal(a.log.filter(i=>i==='resume').length,2)});
test('无音频设备可继续',()=>{const a=createAudioEngine({ctxFactory(){throw Error()}});assert.equal(a.unlock(),false);a.play('keyClick');assert.equal(a.toggle(),true)});
for(const id of ['keyClick','footstep','heartbeat','alarmRiser','clutchDing','fakeTrombone','caughtSfx','shiftClearFanfare','victoryFanfare','phone','spicy','gamepad','sleepmask','fanmilk'])test('合成 '+id,()=>{const a=fixture();a.unlock();a.log.length=0;if(['phone','spicy','gamepad','sleepmask','fanmilk'].includes(id))a.play('modeSound',id);else a.play(id);assert.ok(a.log.includes('start'))});
