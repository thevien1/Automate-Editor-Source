const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript'),path=require('path');
const context={exports:{},__dirname:path.resolve('dist-electron'),process,Buffer,require:n=>n==='./softwareProduct'?{SOFTWARE_CODE:'SV-BROWSER',SOFTWARE_API_BASE:'https://api.svbrowser.site/api/v1/software-keys'}:n==='electron'?{}:n.endsWith('browser-license-reader.cjs')?class{}:require(n)};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/electron/runtimeActivation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,context);
const payload=Buffer.from(JSON.stringify({manifest:{app_password:'test-password'}})).toString('base64');
test('new machine must enter correct password; successful activation binds HWID and persists receipt',async()=>{
 let stored=false;const calls=[];const access=context.exports.createRuntimeActivation({hwid:()=> 'HWID-A',load:()=>stored,save:()=>stored=true,request:async(e,b)=>{calls.push({e,b});return {httpStatus:200,valid:true,allowed:true,data:{deviceActivated:true}}}});
 assert.equal((await access(payload)).allowed,false);assert.equal(calls.length,0);
 assert.equal((await access(payload,'wrong',true)).allowed,false);assert.equal(calls.length,0);
 assert.equal((await access(payload,'test-password',true)).allowed,true);
 assert.equal(calls[0].b.hwid,'HWID-A');assert.equal(calls[0].b.softwareCode,'SV-BROWSER');assert.ok(calls[0].b.softwareName);assert.equal(calls[0].b.consume,true);
 calls.length=0;assert.equal((await access(payload)).allowed,true);assert.deepEqual(calls.map(c=>c.e),['authorize']);
});
test('server denial and full capacity do not unlock or persist receipt',async()=>{
 const access=context.exports.createRuntimeActivation({hwid:()=> 'HWID-B',load:()=>false,save:()=>assert.fail(),request:async()=>({valid:false,allowed:false,data:{deviceActivated:false,isFullyActivated:true}})});
 assert.equal((await access(payload,'test-password',true)).allowed,false);
});
test('copied receipt fails server authorization for another HWID',async()=>{
 const access=context.exports.createRuntimeActivation({hwid:()=> 'HWID-B',load:()=>true,save:()=>assert.fail(),request:async(e,b)=>{assert.equal(e,'authorize');assert.equal(b.hwid,'HWID-B');return {valid:false,allowed:false,data:{deviceActivated:false}}}});
 assert.equal((await access(payload)).allowed,false);
});

test('HTTP errors never authorize even when JSON claims allowed',async()=>{
 const access=context.exports.createRuntimeActivation({hwid:()=> 'HWID',load:()=>true,save:()=>assert.fail(),request:async()=>({httpStatus:403,allowed:true,valid:true})});
 assert.equal((await access(payload)).allowed,false);
});
