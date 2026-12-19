const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'svb-cross-mac-'));
try{
 const {makeMacToolZip}=require('../dist-electron/crossPlatformPackage');const version=require('../package.json').version;
 const template=fs.readFileSync(`release/${version}/mac/SV-Browser-Automate-Editor-${version}-mac-arm64.zip`);
 const name='CI Cross Platform Tool';const root=id=>({id,display_text:id,expanded:true,nodes:[]});
 const payload={manifest:{app_id:'ci-cross-platform',app_name:name,version:'1.0.0'},info:{id:'ci-cross-platform',name,version:'1.0.0'},script:{before_init:root('before'),main_logic:root('main'),after_quit:root('after')},subWorkflows:{}};
 const content=JSON.stringify({header:'SVB_LAUNCH_PACKAGE',payload:Buffer.from(JSON.stringify(payload)).toString('base64')});
 const zip=path.join(dir,'tool.zip');fs.writeFileSync(zip,makeMacToolZip(template,name,content));
 execFileSync('/usr/bin/ditto',['-x','-k',zip,dir]);const app=path.join(dir,name+'.app');
 execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',app],{stdio:'inherit'});
 assert.equal(fs.readFileSync(path.join(dir,name+'.svblaunch'),'utf8'),content);
 execFileSync(process.execPath,['scripts/smoke-mac-editor.cjs',app],{stdio:'inherit',env:{...process.env,SVB_EXPECT_RUNTIME:'1'}});
 console.log('PASS: ZIP generated without macOS tooling preserves code signature and starts companion tool in Runtime.');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
