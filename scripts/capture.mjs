import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {browser} from './browser.mjs';

await mkdir('screenshots',{recursive:true});
const downloads=await mkdtemp(resolve('screenshots','check-'));
const pngSize=b=>[b.readUInt32BE(16),b.readUInt32BE(20)];
try{
 await browser(async({js,size,navigate,shot,wait,errors,external,send})=>{
  const check=async expression=>assert.equal(await js('!!('+expression+')'),true,expression);
  const mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mousePressed'?1:0,clickCount:1});
  async function click(id){
   const [x,y]=await js(`(()=>{const b=document.getElementById('${id}').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`);
   assert.ok(x&&y,id+' 未显示');await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y);await wait(45);
  }
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
  for(const [width,height,dpr] of [[390,844,2],[780,1688,1],[1440,900,1]]){
   await size(width,height,dpr);await navigate();await wait(600);
   assert.deepEqual(errors,[]);
   await js('var g=window.__boss3, S=g.state, E=g.effects, el=id=>document.getElementById(id), visible=id=>!!el(id).offsetWidth;g.freeze();g.advance(10)');
   const phone=width===390,x=width/2,y=height*.63;
   const capture=async name=>{
    await check('el("scene").getContext("2d").getImageData(200,350,1,1).data[0]>0');
    if(phone){await wait(320);assert.deepEqual(await shot('screenshots/'+name+'.png'),[780,1688])}
   };
   await check('visible("home") && S().status==="idle"');await capture('01-home');
   await click('start');
   if(phone){await check('visible("dialog")');await wait(360);await click('dismiss')}
   await check('S().status==="playing" && !visible("dialog") && visible("hud")');
   await click('mute');await check('localStorage.getItem("boss3.muted")==="true" && el("mute").classList.contains("off")');
   await js('g.advance(500)');await click('restart');await check('S().elapsedMs===0 && !visible("dialog")');
   await click('help');await wait(340);await check('visible("dialog") && el("panel").children.length===4');await click('dismiss');
   await check('!visible("dialog")');
   await mouse('mousePressed',x,y);await check('S().action==="slacking"');
   await js('g.advance(2100)');await check('S().modeId==="phone"');
   await js('g.advance(570)');await check('S().modeId==="spicy" && E().particles.some(o=>o.k==="oil")');
   await capture('02-slack-spicy');await mouse('mouseReleased',x,y);
   await js('g.advance(150)');await check('S().action==="working" && !S().holdMs && !E().slack');
   await js('g.start("endless");g.pressDown();g.state().gapMs=12000');
   for(const id of ['phone','spicy','gamepad','sleepmask','fanmilk']){
    await js('g.advance('+(id==='phone'?180:2200)+')');await check('S().modeId==="'+id+'" && E().mode==="'+id+'"');
   }
   await check('S().maxHoldMs===8980 && E().history.filter(e=>e==="modeUp").length===4');
   await js('g.pressUp();g.advance(160)');await check('S().action==="working"');
   for(const kind of ['bluff','passby']){
    await js('g.start();g.pressDown();g.forceVisit("'+kind+'");g.advance(2570)');
    await check('el("alarm").className==="yellow" && S().threat.phase==="warn"');
    await js('g.advance(500)');await check('S().status==="playing" && S().combo===1 && E().history.includes("fakeBrave") && E().labels.some(o=>/虚晃一枪|端咖啡路过/.test(o.v))');
   }
   await js('g.start();g.forceVisit("real");g.pressDown();g.advance(1300)');
   await check('el("alarm").className==="green" && el("alarm").innerText.includes("1.7")');
   await js('g.advance(1300)');await check('el("alarm").className==="orange"');
   await js('g.advance(980)');await check('S().threat.phase==="red" && S().holding && el("alarm").innerText.includes("老板正在看你")');
   await capture('03-boss-red');
   await js('var before=S().score;g.pressUp();g.advance(128)');
   await check('S().score===before+300 && E().history.includes("clutch") && E().labels.some(o=>o.v.includes("+300")) && E().slow>0');
   await js('g.pressDown();g.forceVisit("real");g.advance(1900)');
   await check('S().shiftIndex===1 && S().transitionMs>0 && !S().threat');
   await js('g.advance(950);g.forceVisit("real");g.advance(4900)');await wait(1180);
   await check('S().status==="caught" && visible("result") && el("stamp").textContent==="当场抓包" && ["again","share","back"].every(visible)');
   await capture('04-caught');
   await click('share');await check('visible("preview") && el("poster").width===1080 && el("poster").height===1920');
   if(phone){
    await click('save');const file=resolve(downloads,'boss-3s-score.png');let data;
    for(let i=0;i<50&&!data;i++){await wait(60);data=await readFile(file).catch(()=>null)}
    assert.ok(data,'未保存战绩图');assert.deepEqual(pngSize(data),[1080,1920]);
   }
   await click('close');await click('again');await check('S().status==="playing" && S().score===0');
   await js('g.pressDown();for(let i=0;i<80&&S().status==="playing";i++){S().gapMs=20000;g.advance(1000)}g.advance(1250)');
   await wait(1200);await check('S().clock==="18:00" && S().status==="victory" && S().shiftsCleared===6 && el("stamp").innerText==="准点下班！"');
   await capture('05-victory');await click('back');await wait(800);await click('endless');await check('S().mode==="endless"');
   await js('g.forceVisit("real");g.pressDown();g.advance(4850)');await wait(1170);
   await check('S().status==="caught" && el("collection").innerText.includes("加班结束")');await click('back');await wait(850);
   await click('records');await wait(350);await check('visible("dialog") && el("panel").innerText.includes("社死图鉴")');await click('dismiss');
   await click('mute');await check('localStorage.getItem("boss3.muted")==="false"');
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   console.log(width+'×'+height+' DPR'+dpr+' 通过，控制台错误 0，外部请求 0');
  }
 });
}finally{await rm(downloads,{recursive:true,force:true})}
