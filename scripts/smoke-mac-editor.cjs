// Smoke-test the actual packaged Editor on an isolated native macOS CI runner.
const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os'),fs=require('node:fs/promises'),{spawn}=require('node:child_process'),WebSocket=require('ws');
(async()=>{
 assert.equal(process.platform,'darwin');assert.equal(process.arch,'arm64');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'svb-editor-smoke-'));
 const binary=path.join(path.resolve(process.argv[2]),'Contents/MacOS/SV Browser Automate Editor');
 const child=spawn(binary,['--remote-debugging-address=127.0.0.1','--remote-debugging-port=59223',`--user-data-dir=${dir}`],{stdio:['ignore','ignore','pipe']});
 let errors='',socket;child.stderr.on('data',data=>errors+=data.toString());child.on('error',error=>errors+=error.message);
 try{
  let page;
  for(let i=0;i<90;i++){
   if(child.exitCode!==null||child.signalCode!==null)throw Error('Packaged Editor exited: '+errors);
   try{const pages=await(await fetch('http://127.0.0.1:59223/json/list')).json();page=pages.find(p=>p.type==='page'&&p.url.startsWith('file:')&&p.url.includes('index.html'));if(page)break;}catch{}
   await new Promise(r=>setTimeout(r,500));
  }
  assert.ok(page,'Packaged Editor renderer did not appear: '+errors);
  socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.once('open',resolve);socket.once('error',reject);});
  let ready=false;
  for(let i=0;i<40;i++){
   const reply=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Renderer timeout')),5000);socket.once('message',data=>{clearTimeout(timer);resolve(JSON.parse(data));});});
   socket.send(JSON.stringify({id:i+1,method:'Runtime.evaluate',params:{expression:`Boolean(window.electronAPI && document.getElementById('root')?.children.length && document.body.innerText.includes('${process.env.SVB_EXPECT_RUNTIME ? 'Runtime' : 'Project'}'))`,returnByValue:true}}));
   const result=await reply;if(result.result?.result?.value){ready=true;break;}await new Promise(r=>setTimeout(r,500));
  }
  assert.ok(ready,'Packaged Editor UI or preload failed: '+errors);
  console.log('PASS: actual packaged ARM64 Editor starts, renders UI and exposes isolated preload. This is not notarization or clearance of a user XProtect alert.');
 }finally{socket?.close();child.kill('SIGTERM');await new Promise(r=>setTimeout(r,2000));if(child.exitCode===null && child.signalCode===null)child.kill('SIGKILL');await fs.rm(dir,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
