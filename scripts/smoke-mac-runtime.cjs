// electron scripts/smoke-mac-runtime.cjs path/to/Editor.app
const {app}=require('electron');
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict'),{execFileSync}=require('child_process');
app.whenReady().then(()=>{
 let dir;
 try{
  assert.equal(process.platform,'darwin');
  const source=path.resolve(process.argv[2]);
  const {buildMacRuntime}=require(process.argv[3] ? path.resolve(process.argv[3]) : path.join(source,'Contents/Resources/app.asar/dist-electron/macRuntimeApp.js'));
  dir=fs.mkdtempSync(path.join(os.tmpdir(),'svb-mac-smoke-'));
  const result=buildMacRuntime(source,dir,'Runtime test',JSON.stringify({header:'SVB_LAUNCH_PACKAGE',payload:Buffer.from(JSON.stringify({manifest:{app_password:'test-only'}})).toString('base64')}));
  assert.ok(fs.statSync(result.packagePath).size>0);
  const extracted=path.join(dir,'extracted');
  execFileSync('/usr/bin/ditto',['-x','-k',result.packagePath,extracted]);
  const bundle=path.join(extracted,'Runtime test.app');
  execFileSync('/bin/sh',['-n',path.join(bundle,'Contents/MacOS/SVBRuntimeLauncher')]);
  execFileSync('/usr/bin/codesign',['--verify','--deep',bundle]);
  assert.ok(require('original-fs').statSync(path.join(bundle,'Contents/Resources/app.asar')).size>0);
  assert.ok(fs.existsSync(path.join(bundle,'Contents/Resources/workflow.svblaunch')));
  console.log('PASS: Mac runtime ZIP includes app, signed wrapper, workflow and complete engine');
 }catch(e){console.error(e);console.error('::error::'+String(e.message).replace(/\r/g,'').replace(/\n/g,'%0A'));process.exitCode=1;}
 finally{if(dir)require('original-fs').rmSync(dir,{recursive:true,force:true});app.exit(process.exitCode||0);}
});
