// Shared native geometry for Editor and SV Browser. No page/fingerprint metrics.
const {spawn,execFile}=require('node:child_process');
const {promisify}=require('node:util');const path=require('node:path');
let worker,serial=0,buffer='';const pending=new Map();
const ps=String.raw`$ProgressPreference='SilentlyContinue'
Add-Type @'
using System;using System.Runtime.InteropServices;using System.Text;using System.Threading;
public class SVWindow {
 public delegate bool CB(IntPtr h,IntPtr p);
 [StructLayout(LayoutKind.Sequential)]public struct RECT{public int Left,Top,Right,Bottom;}
 public class Box{public string handle;public int x,y,width,height;}
 [DllImport("user32.dll")]static extern bool EnumWindows(CB cb,IntPtr p);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder text,int size);
 [DllImport("user32.dll")]static extern bool GetWindowRect(IntPtr h,out RECT r);
 [DllImport("dwmapi.dll")]static extern int DwmGetWindowAttribute(IntPtr h,int a,out RECT r,int size);
 [DllImport("user32.dll")]static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int height,uint flags);
 [DllImport("user32.dll")]public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
 static RECT Frame(IntPtr h){RECT r;if(DwmGetWindowAttribute(h,9,out r,16)!=0||r.Right<=r.Left)GetWindowRect(h,out r);return r;}
 static IntPtr Find(uint pid,string handle){if(!String.IsNullOrEmpty(handle)){IntPtr found=new IntPtr(Int64.Parse(handle));uint owner;GetWindowThreadProcessId(found,out owner);if(owner!=pid)throw new Exception("Window PID changed");return found;}IntPtr best=IntPtr.Zero;long area=0;EnumWindows((h,l)=>{uint owner;GetWindowThreadProcessId(h,out owner);if(owner!=pid)return true;StringBuilder c=new StringBuilder(256);GetClassName(h,c,256);if(c.ToString()!="Chrome_WidgetWin_1")return true;RECT r=Frame(h);long a=(long)(r.Right-r.Left)*(r.Bottom-r.Top);if(a>area&&r.Right-r.Left>100&&r.Bottom-r.Top>100){area=a;best=h;}return true;},IntPtr.Zero);if(best==IntPtr.Zero)throw new Exception("No Chromium window for PID");return best;}
 public static Box Run(uint pid,string handle,bool move,int x,int y,int w,int height){IntPtr h=Find(pid,handle);if(move){RECT outer;GetWindowRect(h,out outer);RECT visible=Frame(h);int l=visible.Left-outer.Left,t=visible.Top-outer.Top,r=outer.Right-visible.Right,b=outer.Bottom-visible.Bottom;if(!SetWindowPos(h,IntPtr.Zero,x-l,y-t,w+l+r,height+t+b,20))throw new Exception("SetWindowPos failed");Thread.Sleep(100);}RECT f=Frame(h);return new Box{handle=h.ToInt64().ToString(),x=f.Left,y=f.Top,width=f.Right-f.Left,height=f.Bottom-f.Top};}
}
'@
[SVWindow]::SetThreadDpiAwarenessContext([IntPtr](-4))|Out-Null
while($line=[Console]::ReadLine()){
 try{$r=$line|ConvertFrom-Json;$v=[SVWindow]::Run([uint32]$r.pid,[string]$r.handle,($r.action -eq 'set'),[int]$r.x,[int]$r.y,[int]$r.width,[int]$r.height);$out=@{id=$r.id;success=$true;value=$v}}
 catch{$out=@{id=$r.id;success=$false;error=$_.Exception.Message}}
 [Console]::Out.WriteLine(($out|ConvertTo-Json -Compress))
}`;
function stopWindowGeometry(){worker?.kill();worker=undefined;for(const request of pending.values()){clearTimeout(request.timer);request.reject(Error('Window helper stopped'));}pending.clear();}
function winRequest(data){return new Promise((resolve,reject)=>{
 if(!worker){worker=spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(ps,'utf16le').toString('base64')],{stdio:['pipe','pipe','ignore'],windowsHide:true});buffer='';worker.stdout.setEncoding('utf8');worker.stdout.on('data',chunk=>{buffer+=chunk;let n;while((n=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,n);buffer=buffer.slice(n+1);try{const result=JSON.parse(line),p=pending.get(result.id);if(p){clearTimeout(p.timer);pending.delete(result.id);result.success?p.resolve(result.value):p.reject(Error(result.error));}}catch{}}});worker.on('error',stopWindowGeometry);worker.on('exit',()=>{worker=undefined;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Window helper exited'));}pending.clear();});}
 const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('Native window timeout'));},15000);pending.set(id,{resolve,reject,timer});worker.stdin.write(JSON.stringify({id,...data})+'\n');
 });}
async function macRead(pid,handle,hint){
 const source=`ObjC.import('Foundation');ObjC.import('CoreGraphics');var list=$.CGWindowListCopyWindowInfo(0,0),a=[];function num(d,k){return Number(ObjC.unwrap(d.objectForKey(k)));}for(var i=0;i<$.CFArrayGetCount(list);i++){var d=ObjC.castRefToObject($.CFArrayGetValueAtIndex(list,i));if(num(d,'kCGWindowOwnerPID')!==${pid}||num(d,'kCGWindowLayer')!==0)continue;var r=d.objectForKey('kCGWindowBounds');var w={handle:String(num(d,'kCGWindowNumber')),x:num(r,'X'),y:num(r,'Y'),width:num(r,'Width'),height:num(r,'Height'),onScreen:Boolean(ObjC.unwrap(d.objectForKey('kCGWindowIsOnscreen')))};if(w.width>100&&w.height>100${handle?`&&w.handle==='${Number(handle)}'`:''})a.push(w);}var hint=${JSON.stringify(hint||{})};function distance(w){return Math.abs(w.width-(hint.width||w.width))+Math.abs(w.height-(hint.height||w.height))+Math.abs(w.x-(hint.left??w.x))+Math.abs(w.y-(hint.top??w.y));}a.sort(function(x,y){return distance(x)-distance(y);});if(!a.length)throw Error('No native Mac browser window');JSON.stringify(a[0]);`;
 const {stdout}=await promisify(execFile)('/usr/bin/osascript',['-l','JavaScript','-e',source],{timeout:5000});return JSON.parse(stdout.trim());}
async function macActivate(pid){
 const source=`ObjC.import('AppKit');var app=$.NSRunningApplication.runningApplicationWithProcessIdentifier(${pid});if(!app)throw Error('Browser process not registered with macOS');app.unhide;var accepted=app.activateWithOptions(3);JSON.stringify({accepted:Boolean(accepted)});`;
 await promisify(execFile)('/usr/bin/osascript',['-l','JavaScript','-e',source],{timeout:5000});
}
function hostScreen(){try{return require('electron').screen;}catch{return null;}}
function matches(a,b){return ['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<=2);}
async function fitNativeBrowserWindow(send,targetId,desired){
 if(![desired.x,desired.y,desired.width,desired.height].every(Number.isFinite)||desired.width<1||desired.height<1)throw Error('Invalid screen rectangle');
 const info=await send('Browser.getWindowForTarget',{targetId});const windowId=info.windowId;if(windowId===undefined)throw Error('No browser window');if(info.bounds?.windowState&&info.bounds.windowState!=='normal')await send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}});
 const processes=await send('SystemInfo.getProcessInfo');const pid=Number(processes.processInfo.find(p=>p.type==='browser')?.id);if(!Number.isInteger(pid)||pid<=0)throw Error('No browser PID');
 let actual,activationError;
 if(process.platform==='win32'){
  const screen=hostScreen();const rectangle=screen?.dipToScreenRect?screen.dipToScreenRect(null,desired):desired;
  const native=await winRequest({action:'set',pid,...rectangle});actual=screen?.screenToDipRect?screen.screenToDipRect(null,{x:native.x,y:native.y,width:native.width,height:native.height}):native;
 }else if(process.platform==='darwin'){
  // A correct frame can belong to a hidden app or another Space. Restore native visibility too.
  const reveal=async()=>{try{await macActivate(pid);}catch(error){activationError=error.message;}try{await send('Target.activateTarget',{targetId});}catch(error){activationError=activationError||error.message;}};
  await reveal();await new Promise(r=>setTimeout(r,150));
  actual=await macRead(pid,undefined,info.bounds);const handle=actual.handle;
  for(let i=0;i<4&&!matches(actual,desired);i++){
   const {bounds}=await send('Browser.getWindowBounds',{windowId});const rx=bounds.width/actual.width,ry=bounds.height/actual.height;
   await send('Browser.setWindowBounds',{windowId,bounds:{left:Math.round(bounds.left+(desired.x-actual.x)*rx),top:Math.round(bounds.top+(desired.y-actual.y)*ry),width:Math.round(desired.width*rx),height:Math.round(desired.height*ry)}});
   await new Promise(r=>setTimeout(r,120));actual=await macRead(pid,handle);
  }
  if(!actual.onScreen){await reveal();await new Promise(r=>setTimeout(r,250));actual=await macRead(pid,handle);}
 }else throw Error('Native window layout supports Windows and macOS');
 const visible=process.platform==='darwin'?actual.onScreen:undefined;
 const warning=visible===false?'Chrome đã kết nối nhưng cửa sổ vẫn đang ẩn hoặc nằm trên Space khác của macOS. Kiểm tra Mission Control/Spaces và thử mở lại profile.'+(activationError?' '+activationError:''):matches(actual,desired)?undefined:`Core/OS giữ cửa sổ ${actual.width}×${actual.height}, ô màn hình cần ${desired.width}×${desired.height}. Chọn ít cột/hàng hơn hoặc màn hình có vùng làm việc lớn hơn; Chromium không chấp nhận ô nhỏ này.`;
 return {success:visible!==false,matched:matches(actual,desired),visible,bounds:{left:actual.x,top:actual.y,width:actual.width,height:actual.height},warning};
}
function fitWindowScale(scale,width,height){const current=Number.isFinite(+scale)&&+scale>0?+scale:1;return Math.max(0.1,Math.min(current,Math.floor(Math.min((width-24)/600,(height-24)/400)*100)/100));}
module.exports={fitNativeBrowserWindow,fitWindowScale,stopWindowGeometry};
