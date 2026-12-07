const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm'),ts=require('typescript');
const context={exports:{},require:n=>n==='electron'?{}:require(n)};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/electron/license.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,context);
const create=context.exports.createLicenseService;
test('check then consume once; repeated activation and restart do not consume again',async()=>{
 const calls=[];let stored=null;
 const deps={verify:async(k,c)=>{calls.push(c);return {valid:true,remainingActivations:0}},load:()=>stored,save:k=>{stored=k}};
 const s=create(deps);
 const a=s.activate('SV-test'),b=s.activate('SV-test');
 assert.equal((await a).pro,true);await b;
 await s.activate('SV-test');
 assert.deepEqual(calls,[false,true]);
 assert.equal(create(deps).status().pro,true);
 assert.equal(stored,'SV-test');
});
test('invalid check never consumes or grants PRO',async()=>{
 const calls=[];const s=create({verify:async(k,c)=>{calls.push(c);return {valid:false}},load:()=>null,save:()=>assert.fail()});
 assert.equal((await s.activate('PRO')).pro,false);
 assert.deepEqual(calls,[false]);assert.equal(s.status().pro,false);
});
test('failed consumption or network never grants new entitlement and is not retried',async()=>{
 for(const throws of [false,true]){
 let count=0;
 const s=create({verify:async()=>{count++;if(count===1)return {valid:true};if(throws)throw Error();return {valid:false}},load:()=>null,save:()=>assert.fail()});
 assert.equal((await s.activate('test')).pro,false);assert.equal(s.status().pro,false);assert.equal(count,2);
 }
});
test('storage failure keeps successful activation for this session without consuming again',async()=>{
 let count=0;const s=create({verify:async()=>{count++;return {valid:true}},load:()=>null,save:()=>{throw Error()}});
 assert.equal((await s.activate('test')).pro,true);await s.activate('test');assert.equal(count,2);
});
