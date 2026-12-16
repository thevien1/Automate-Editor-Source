const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript');
const cache={};function load(file){if(cache[file])return cache[file];const ctx={exports:{},require:n=>n==='./workflowLocation'?load('src/utils/workflowLocation.ts'):require(n)};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,ctx);return cache[file]=ctx.exports;}
const {collectApplicationInputs,applicationInputValue}=load('src/utils/applicationInputs.ts');
function node(name,allow,value='default'){return {id:name,type:1,output_variable_name:name,raw_input:JSON.stringify([{Key:'ALLOW_USER_INPUT',Value:allow},{Key:'VALUE',Value:value}])};}
function script(nodes){return {main_logic:{id:'root',display_text:'Main logic',expanded:false,nodes}};}
test('collect enabled inputs in nested blocks and sub-workflows; normalize dollar names and deduplicate',()=>{
 const project={script:script([{id:'nested',nodes:[node('$a','True'),node('hidden','False')]}]),subWorkflows:{helper:script([node('a',true),node('b',true,'other')])}};
 const fields=collectApplicationInputs(project);assert.equal(fields.length,2);assert.equal(fields[0].name,'a');assert.equal(fields[0].defaultValue,'default');assert.equal(fields[1].name,'b');
});
test('entered text and explicit blank override default; unchecked variables do not use interface input',()=>{
 assert.equal(applicationInputValue(node('$a',true),{a:'hello $literal'}),'hello $literal');
 assert.equal(applicationInputValue(node('a',true),{a:''}),'');
 assert.equal(applicationInputValue(node('a',true),{}),undefined);
 assert.equal(applicationInputValue(node('a',false),{a:'ignored'}),undefined);
});
test('malformed or unnamed nodes do not create unusable fields',()=>{
 assert.equal(collectApplicationInputs({script:script([{type:1,raw_input:'bad'},node('',true)])}).length,0);
});
test('input notes survive package serialization and use first nonempty note for duplicate names',()=>{
 const a=node('fixedPassword',true);a.comment='  Nhập mật khẩu cố định\nkhi passMode = fixed  ';
 const project={script:script([a]),subWorkflows:{}};
 const unpacked=JSON.parse(JSON.stringify(project));
 assert.equal(collectApplicationInputs(unpacked)[0].note,'Nhập mật khẩu cố định\nkhi passMode = fixed');
 const blank=node('a',true);const noted=node('$a',true);noted.comment='Hướng dẫn nhập';
 const result=collectApplicationInputs({script:script([blank,noted])});assert.equal(result.length,1);assert.equal(result[0].note,'Hướng dẫn nhập');
 assert.equal(collectApplicationInputs({script:script([node('plain',true)])})[0].note,'');
});
