const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript');
const ctx={exports:{},URLSearchParams};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/utils/runtimeIsolation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,ctx);
const {runtimeConfigKey,packagedRuntimeDefaults,runtimeMode}=ctx.exports;
test('packaged app has separate configuration from Editor and other apps',()=>{
 const editor={folderPath:'D:/Project',info:{id:'id1',name:'App'}};
 const app={...editor,isPackaged:true,manifest:{app_id:'id1',software_code:'APP-A'}};
 assert.notEqual(runtimeConfigKey(editor),runtimeConfigKey(app));assert.notEqual(runtimeConfigKey(app),runtimeConfigKey({...app,manifest:{app_id:'id1',software_code:'APP-B'}}));
 assert.equal(runtimeConfigKey(app),runtimeConfigKey({...app,folderPath:'D:/Elsewhere'}));
});
test('first run removes publisher selection without changing source configuration',()=>{
 const config={selectedProfileIds:['private-profile'],numThreads:4,applicationInputValues:{a:'hello'}};
 const clean=packagedRuntimeDefaults(config);assert.equal(clean.selectedProfileIds.length,0);assert.equal(clean.numThreads,4);assert.equal(config.selectedProfileIds.length,1);
});
test('Runtime URL and packaged project disable Editor updater scheduling',()=>{
 assert.equal(runtimeMode('?mode=runtime'),true);assert.equal(runtimeMode('?package=app.svblaunch'),true);assert.equal(runtimeMode('',true),true);assert.equal(runtimeMode(''),false);
});
