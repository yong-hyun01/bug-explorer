
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8');[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].forEach(m=>new vm.Script(m[1]));console.log('JS syntax PASS');
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bug-joystick-test-'));const chrome=cp.spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-gpu','--disable-background-networking','--no-proxy-server','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});let sock;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{
 const pf=path.join(profile,'DevToolsActivePort');for(let i=0;i<80&&!fs.existsSync(pf);i++)await wait(250);
 const port=fs.readFileSync(pf,'utf8').split(/\r?\n/)[0];const tabs=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());sock=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((res,rej)=>{sock.addEventListener('open',res,{once:true});sock.addEventListener('error',rej,{once:true})});
 let id=0;const pending=new Map(),errors=[];sock.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});sock.send(JSON.stringify({id:n,method,params}));setTimeout(()=>{if(pending.delete(n))reject(Error('timeout '+method))},55000).unref()});
 const ev=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 const pair=(x,y,i=1)=>({x:Math.round(x),y:Math.round(y),id:i,radiusX:6,radiusY:6,force:1}), touch=(type,points)=>send('Input.dispatchTouchEvent',{type,touchPoints:points});
 const getLayout=()=>ev(`(()=>{const rect=id=>{let r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,cx:r.x+r.width/2,cy:r.y+r.height/2}};return {w:innerWidth,h:innerHeight,scroll:document.documentElement.scrollWidth,stick:rect('joyBase'),jump:rect('btnJ'),catch:rect('btnA'),cv:rect('cv')};})()`);
 const checkLayout=r=>{assert(r.scroll<=r.w+2);for(let k of ['stick','jump','catch']){const b=r[k];assert(b.x>=-1&&b.y>=-1&&b.right<=r.w+1&&b.bottom<=r.h+1,k+' clipped '+JSON.stringify(r));}assert(r.jump.right<=r.catch.x+1);assert(r.stick.right<r.jump.x);};
 await send('Runtime.enable');await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await send('Page.navigate',{url:(process.env.GAME_URL || 'http://127.0.0.1:8032/index.html')+'?joystick-test='+Date.now()});for(let i=0;i<90;i++){await wait(250);if(await ev('typeof window.__dbg?.controls==="function"'))break}
 assert(await ev('typeof window.__dbg?.controls==="function"'));
 const decode=await ev(`(async()=>{const body=await fetch(location.href).then(r=>r.text());const src=body.split('const HERO_B_ATLASES = ')[1].split(/\\r?\\n/)[0].replace(/;$/,'');const a=JSON.parse(src);return Promise.all(Object.entries(a).map(async ([key,value])=>{const img=new Image();img.src=value.src;await img.decode();return [key,img.naturalWidth,img.naturalHeight,value.anchors.length]}))})()`);
 assert.equal(decode.length,8);for(const row of decode){assert.deepStrictEqual(row.slice(1),[896,448,8])};console.log('Photo poodle: all 8 atlases decoded PASS',JSON.stringify(decode));
 for(const [region,expected] of [['sky','sky'],['deepsea','deepsea'],['freshwater','river'],['subterranean','underground']]){await ev('document.querySelector("[data-region='+region+']").click()');await wait(200);assert.equal(await ev('__dbg.heroAnimation().key'),expected);console.log(region+' poodle state PASS')};
 await ev('document.querySelector("[data-region=meadow]").click()');await wait(200);

 await ev('document.getElementById("sndBtn").click()');
 let r=await getLayout();checkLayout(r);console.log('390px portrait layout PASS',JSON.stringify({stick:r.stick.w,jump:r.jump.w,catch:r.catch.w}));
 const pos=()=>ev('({x:__dbg.player.x,gy:__dbg.player.gy,py:__dbg.player.py,y:__dbg.player.y,dir:__dbg.player.dir,cd:__dbg.player.cd,swing:__dbg.player.swing,c:__dbg.controls(),keys:{...__dbg.keys}})');
 // Drag anywhere on scene, diagonal down-right.
 let before=await pos(),start=pair(r.cv.cx,r.cv.cy),moved=pair(r.cv.cx+43,r.cv.cy+28);
 await touch('touchStart',[start]);await touch('touchMove',[moved]);await wait(200);let p=await pos();assert(p.x>before.x+5&&p.gy>before.gy+3&&p.c.x>0&&p.c.y>0&&p.dir===1,'canvas drag '+JSON.stringify(p));assert(await ev('!document.getElementById("sceneJoy").hidden'));await touch('touchEnd',[]);await wait(80);assert((await pos()).c.x===0);assert(await ev('document.getElementById("sceneJoy").hidden'));console.log('Actual canvas drag + diagonal + release PASS');
 // Fixed pad incremental direction and analog speed.
 before=await pos();const center=pair(r.stick.cx,r.stick.cy),small=pair(r.stick.cx-15,r.stick.cy-10);await touch('touchStart',[center]);await touch('touchMove',[small]);await wait(160);p=await pos();assert(p.x<before.x&&p.c.x<0&&Math.hypot(p.c.x,p.c.y)<0.6&&p.dir===-1,'small drag '+JSON.stringify(p));await touch('touchMove',[pair(r.stick.cx+46,r.stick.cy)]);await wait(120);p=await pos();assert(p.c.x>.9&&p.dir===1);await touch('touchEnd',[]);console.log('Analog sneak / full speed / reverse while held PASS');
 // Real two-finger interaction on stick + jump.
 const right=pair(r.stick.cx+42,r.stick.cy,1),jump=pair(r.jump.cx,r.jump.cy,2);
 await touch('touchStart',[center]);await touch('touchMove',[right]);await wait(60);await touch('touchStart',[right,jump]);await wait(200);p=await pos();assert(p.y<0&&p.c.x>.7,'two finger jump '+JSON.stringify(p));await touch('touchEnd',[]);await wait(650);console.log('Actual two-touch move + jump PASS');
 // Real two-finger move and catch; keep tests away from active bugs to avoid modal.
 await ev('for (const b of __dbg.bugs()) {b.x=30;b.y=70;}');r=await getLayout();
 const catchPt=pair(r.catch.cx,r.catch.cy,2);await touch('touchStart',[center]);await touch('touchMove',[right]);await wait(50);await touch('touchStart',[right,catchPt]);await wait(100);p=await pos();assert(p.cd>0&&p.c.x>.7,'two finger catch '+JSON.stringify(p));await touch('touchEnd',[]);console.log('Actual two-touch move + catch PASS');
 // Cancel, fast taps before next frame, keyboard compatibility.
 await wait(600);await ev('for(const b of __dbg.bugs()){b.x=30;b.y=70;} document.getElementById("btnA").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerId:95,pointerType:"touch",button:0,cancelable:true}));document.getElementById("btnA").dispatchEvent(new PointerEvent("pointerup",{bubbles:true,pointerId:95,pointerType:"touch",button:0}));');await wait(70);assert((await pos()).cd>0,'short pulse missed');await wait(550);
 await touch('touchStart',[center]);await touch('touchMove',[right]);await touch('touchCancel',[]);assert((await pos()).c.x===0,'cancel stuck');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await wait(100);assert((await pos()).c.x===-1);await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});assert((await pos()).c.x===0);console.log('Short tap, cancel, keyboard release PASS');
 // Free-flight vertical control.
 await ev('document.querySelector("[data-region=sky]").click()');await wait(150);r=await getLayout();before=await pos();await touch('touchStart',[pair(r.stick.cx,r.stick.cy)]);await touch('touchMove',[pair(r.stick.cx,r.stick.cy-43)]);await wait(220);p=await pos();assert(p.py<before.py-4&&p.c.y<-.8);await touch('touchEnd',[]);assert(await ev('document.getElementById("btnJ").hidden'));await ev('document.querySelector("[data-region=meadow]").click()');await wait(200);console.log('Sky vertical movement / free-map buttons PASS');
 // Small screen and landscape positions.
 for(const [w,h] of [[320,568],[844,390]]){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true});await wait(220);r=await getLayout();checkLayout(r);console.log(w+'x'+h+' layout PASS',JSON.stringify({stick:r.stick.w,jump:r.jump.w,catch:r.catch.w}));}
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await wait(250);if(process.env.JOYSTICK_SCREENSHOT){const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(process.env.JOYSTICK_SCREENSHOT,Buffer.from(shot.data,'base64'));console.log('Screenshot:',process.env.JOYSTICK_SCREENSHOT);}console.log('Exceptions',JSON.stringify(errors));assert.equal(errors.length,0);
 }finally{sock?.close();chrome.kill();await wait(300);const resolved=path.resolve(profile);if(path.dirname(resolved)===path.resolve(os.tmpdir())&&path.basename(resolved).startsWith('bug-joystick-test-')){try{fs.rmSync(resolved,{recursive:true,force:true})}catch{}}}
})().catch(e=>{console.error(e);process.exitCode=1});
