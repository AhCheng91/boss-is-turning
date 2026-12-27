import {spawn} from 'node:child_process';
import {mkdir,rm,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
export async function browser(run){
 const profile='/tmp/boss3-chrome';
 await mkdir(profile);
 const child=spawn('/usr/bin/chromium',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=9223','--user-data-dir='+profile,'--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','about:blank'],{stdio:'ignore'});
 const closed=once(child,'exit');let socket;
 try{
  let page;
  for(let i=0;i<100&&!page;i++){
    await wait(65);
    try{page=(await (await fetch('http://127.0.0.1:9223/json')).json()).find(x=>x.type==='page')}catch{}
  }
  if(!page)throw Error('浏览器启动失败');
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let id=0;const pending=new Map(),errors=[],external=[];
  socket.onmessage=e=>{
    const msg=JSON.parse(e.data),p=msg.params;
    if(msg.id){pending.get(msg.id)?.(msg);pending.delete(msg.id);return}
    if(msg.method==='Runtime.exceptionThrown')errors.push(p.exceptionDetails.exception?.description||p.exceptionDetails.text);
    if(msg.method==='Runtime.consoleAPICalled'&&p.type==='error')errors.push(p.args);
    if(msg.method==='Log.entryAdded'&&p.entry.level==='error')errors.push(p.entry.text);
if(msg.method==='Network.requestWillBeSent'&&new URL(p.request.url).protocol!=='file:'&&new URL(p.request.url).hostname!=='127.0.0.1')external.push(p.request.url.slice(0,60));
  };
  const send=(method,params={})=>new Promise((ok,fail)=>{pending.set(++id,r=>r.error?fail(Error(r.error.message)):ok(r.result));socket.send(JSON.stringify({id,method,params}))});
  for(const domain of ['Runtime','Log','Network','Page'])await send(domain+'.enable');
  const js=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  const size=(width,height,deviceScaleFactor=1)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor,mobile:width<900});
  const navigate=async(file='index.html')=>{await send('Page.navigate',{url:pathToFileURL(resolve(file)).href});await wait(250)};
  const shot=async file=>{const {data}=await send('Page.captureScreenshot',{format:'png'});const png=Buffer.from(data,'base64');await writeFile(file,png);return [png.readUInt32BE(16),png.readUInt32BE(20)]};
  await run({send,js,size,navigate,shot,wait,errors,external});
 }finally{
  if(socket?.readyState===1){socket.send(JSON.stringify({id:999999,method:'Browser.close'}));socket.close()}
  const timer=setTimeout(()=>child.kill('SIGTERM'),1100);await closed;clearTimeout(timer);await rm(profile,{force:true,recursive:true,maxRetries:5});
 }
}
