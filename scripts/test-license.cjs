const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript'),path=require('path');
function fixture(valid=true,type='monthly'){
 const calls=[];const context={console,exports:{},__dirname:path.resolve('dist-electron'),process:{cwd:()=> 'C:/Editor',execPath:'C:/Editor/app.exe'},URLSearchParams,AbortSignal,
 fetch:async(url,options)=>{calls.push({url,options});return {ok:true,status:200,json:async()=>({valid,license:{type}})}},
 require:n=>n==='electron'?{app:{getPath:()=> 'C:/AppData'},ipcMain:{handle:()=>{}}}:n==='node:fs'?{readFileSync:()=> 'encrypted'}:n.endsWith('browser-license-reader.cjs')?class {getHWID(){return 'TEST-HWID'} decryptData(){return JSON.stringify({key:'SV-test',payload:{type}})}}:require(n)};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/electron/license.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,context);return {api:context.exports,calls};
}
test('browser entitlement uses license check, never software password activation',async()=>{const f=fixture();assert.equal(await f.api.hasProLicense(),true);assert.ok(f.calls.every(c=>c.url.includes('/license/check?')));});
test('invalid and trial browser licenses cannot build',async()=>{for(const f of [fixture(false),fixture(true,'trial'),fixture(true,'free')])assert.equal(await f.api.hasProLicense(),false);});
test('build password is checked without consuming activations',async()=>{const f=fixture();assert.equal(await f.api.verifyBuildPassword('SV-password'),true);const c=f.calls[0];assert.ok(c.url.endsWith('/software-keys/verify'));assert.deepEqual(JSON.parse(c.options.body),{password:'SV-password',consume:false});});


test('consumption is explicit and normal verification does not spend an activation',async()=>{const f=fixture();await f.api.verifyBuildPassword('test',true);assert.equal(JSON.parse(f.calls[0].options.body).consume,true);});
