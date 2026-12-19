// Real Chromium profiles, blank temporary data only; measure native bounds, not screen fingerprint emulation.
const {app,screen}=require('electron'),fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict'),{spawn}=require('child_process'),WebSocket=require('ws');
const {fitNativeBrowserWindow,fitWindowScale,stopWindowGeometry}=require('./window-geometry.cjs');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{const temp=fs.mkdtempSync(path.join(os.tmpdir(),'svb-native-grid-')),browsers=[];try{
 const chrome=process.env.SVB_CHROME_EXE||(process.platform==='win32'?path.join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'):'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');assert.ok(fs.existsSync(chrome),'Official Chrome missing: '+chrome);
 const display=screen.getPrimaryDisplay(),area=display.workArea,boxes=[];
 for(let index=0;index<10;index++){
  const col=index%5,row=Math.floor(index/5),x=area.x+Math.floor(col*area.width/5),y=area.y+Math.floor(row*area.height/2),right=area.x+Math.floor((col+1)*area.width/5),bottom=area.y+Math.floor((row+1)*area.height/2),desired={x,y,width:right-x,height:bottom-y};
  const scale=fitWindowScale(1,desired.width,desired.height),dir=path.join(temp,String(index));fs.mkdirSync(dir);
  const child=spawn(chrome,['--remote-debugging-port=0','--remote-debugging-address=127.0.0.1',`--user-data-dir=${dir}`,'--no-first-run','--no-default-browser-check',`--window-size=${desired.width},${desired.height}`,`--force-device-scale-factor=${scale}`,'about:blank'],{stdio:'ignore',windowsHide:true});const instance={child};browsers.push(instance);
  let endpoint;for(let n=0;n<150;n++){try{const lines=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);endpoint=`ws://127.0.0.1:${lines[0]}${lines[1]}`;break;}catch{}await delay(100);}assert.ok(endpoint,'Browser startup timeout');
  const ws=new WebSocket(endpoint);instance.ws=ws;await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});let next=0;const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++next,timer=setTimeout(()=>{ws.off('message',handler);reject(Error('CDP timeout '+method));},10000);const handler=data=>{const r=JSON.parse(data);if(r.id===id){clearTimeout(timer);ws.off('message',handler);r.error?reject(Error(r.error.message)):resolve(r.result);}};ws.on('message',handler);ws.send(JSON.stringify({id,method,params}));});instance.send=send;
  const targets=await send('Target.getTargets'),page=targets.targetInfos.find(p=>p.type==='page');
  const result=await fitNativeBrowserWindow(send,page.targetId,desired);assert.equal(result.matched,true,JSON.stringify({index,scale,desired,result}));boxes.push(result.bounds);
  console.log(JSON.stringify({index:index+1,display:{width:area.width,height:area.height,dpi:display.scaleFactor},scale,actual:result.bounds}));
 }
 for(let a=0;a<boxes.length;a++)for(let b=a+1;b<boxes.length;b++){const x=Math.min(boxes[a].left+boxes[a].width,boxes[b].left+boxes[b].width)-Math.max(boxes[a].left,boxes[b].left),y=Math.min(boxes[a].top+boxes[a].height,boxes[b].top+boxes[b].height)-Math.max(boxes[a].top,boxes[b].top);assert.ok(x<=2||y<=2,'Native browser windows overlap');}
 console.log('PASS: ten native browser windows fit current work area, five above/five below, without overlap.');
}catch(error){console.error(error);process.exitCode=1;}finally{for(const b of browsers){try{await b.send?.('Browser.close');}catch{}b.ws?.close();if(b.child.exitCode===null)b.child.kill();}stopWindowGeometry();await delay(700);if(path.dirname(temp)===os.tmpdir()&&path.basename(temp).startsWith('svb-native-grid-'))try{fs.rmSync(temp,{recursive:true,force:true});}catch{}app.exit(process.exitCode||0);}});
