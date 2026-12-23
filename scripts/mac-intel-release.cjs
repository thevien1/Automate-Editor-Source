// Native Intel build tooling. The application itself is checked out from its immutable release tag.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createRequire}=require('node:module'),{execFileSync,spawnSync}=require('node:child_process');
const source=path.resolve(process.argv[2]),mode=process.argv[3]||'verify',req=createRequire(path.join(source,'package.json')),version=req('./package.json').version;
if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Invalid release version');
const bundle=path.join(source,'release/mac/SV Browser Automate Editor.app');
function runProbe(app,env={}){
 const original=fs.readFileSync(path.join(source,'scripts/smoke-mac-editor.cjs'),'utf8');
 const armAssertion="assert.equal(process.arch,'arm64')";assert.ok(original.includes(armAssertion),'Known native smoke harness required');
 // Only adapt an external, post-build test harness. Never modify the signed app or tagged app source.
 const harness=path.join(source,'scripts','.native-intel-smoke.cjs');
 fs.writeFileSync(harness,original.replace(armAssertion,"assert.equal(process.arch,'x64')").replaceAll('ARM64','Intel x64'));
 try{execFileSync(process.execPath,[harness,app],{cwd:source,stdio:'inherit',env:{...process.env,...env}});}finally{fs.unlinkSync(harness);}
}
if(mode==='verify'){
 assert.equal(process.platform,'darwin');assert.equal(process.arch,'x64','Use a native Intel runner');
 const binary=path.join(bundle,'Contents/MacOS/SV Browser Automate Editor');
 assert.equal(execFileSync('/usr/bin/lipo',['-archs',binary],{encoding:'utf8'}).trim(),'x86_64');
 execFileSync('/usr/bin/codesign',['--verify','--deep','--strict','--verbose=4',bundle],{stdio:'inherit'});
 const signature=spawnSync('/usr/bin/codesign',['--display','--verbose=4',bundle],{encoding:'utf8'});assert.equal(signature.status,0);assert.match(signature.stdout+signature.stderr,/^Signature=adhoc$/m);
 const report=[];for(const [command,args] of [['/usr/bin/sw_vers',[]],['/usr/sbin/spctl',['--assess','--type','execute','--verbose=4',bundle]],['/usr/bin/syspolicy_check',['distribution',bundle]]]){const result=spawnSync(command,args,{encoding:'utf8',timeout:120000}),output=(result.stdout||'')+(result.stderr||'');report.push(JSON.stringify({command,status:result.status,error:result.error?.message,output},null,2));if(/malware|malicious|XProtect.*(?:blocked|detected)|revoked/i.test(output))throw Error('macOS security assessment blocked Intel release');}
 fs.writeFileSync(path.join(source,'mac-intel-security-report.txt'),report.join('\n'));
 runProbe(bundle);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'svb-intel-runtime-'));
 try{
  const {makeMacToolZip}=req('./dist-electron/crossPlatformPackage.js'),name='Intel Runtime',root=id=>({id,display_text:id,expanded:true,nodes:[]});
  const payload={manifest:{app_id:'ci-intel',app_name:name,version:'1.0.0'},info:{id:'ci-intel',name,version:'1.0.0'},script:{before_init:root('before'),main_logic:root('main'),after_quit:root('after')},subWorkflows:{}};
  const content=JSON.stringify({header:'SVB_LAUNCH_PACKAGE',payload:Buffer.from(JSON.stringify(payload)).toString('base64')});
  const template=fs.readFileSync(path.join(source,`release/SV-Browser-Automate-Editor-${version}-mac-x64.zip`)),zip=path.join(temp,'runtime.zip');
  fs.writeFileSync(zip,makeMacToolZip(template,name,content));execFileSync('/usr/bin/ditto',['-x','-k',zip,temp]);const tool=path.join(temp,name+'.app');
  execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',tool],{stdio:'inherit'});runProbe(tool,{SVB_EXPECT_RUNTIME:'1'});
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
 console.log('PASS: actual Intel x86_64 Editor and companion Runtime launch on native Intel; signature intact.');
}else if(mode==='collect'){
 const yaml=req('js-yaml'),dir=path.join(source,'release'),manifest=yaml.load(fs.readFileSync(path.join(dir,'latest-mac.yml'),'utf8'));
 assert.equal(manifest.version,version);assert.ok(manifest.files?.length);
 const names=new Set();for(const file of manifest.files){const name=decodeURIComponent(file.url);assert.equal(path.basename(name),name);assert.ok(name.includes('-mac-x64.'));const b=fs.readFileSync(path.join(dir,name));assert.equal(b.length,file.size);assert.equal(crypto.createHash('sha512').update(b).digest('base64'),file.sha512);names.add(name);}
 for(const ext of ['dmg','zip']){const name=`SV-Browser-Automate-Editor-${version}-mac-x64.${ext}`;assert.ok(fs.statSync(path.join(dir,name)).size>0);names.add(name);}
 for(const name of [...names])if(fs.existsSync(path.join(dir,name+'.blockmap')))names.add(name+'.blockmap');
 const out=path.join(dir,version,'mac');fs.mkdirSync(out,{recursive:true});for(const name of names)fs.copyFileSync(path.join(dir,name),path.join(out,name));
 // Keep the existing ARM64 update manifest untouched when supplementing the release.
 fs.copyFileSync(path.join(dir,'latest-mac.yml'),path.join(out,'latest-mac-x64.yml'));names.add('latest-mac-x64.yml');
 fs.writeFileSync(path.join(out,'DOWNLOAD-MACOS.txt'),`MAC INTEL (Core i5 / i7 / i9): SV-Browser-Automate-Editor-${version}-mac-x64.dmg\nMAC APPLE SILICON (M1 / M2 / M3 / M4 / M5): chon file mac-arm64.dmg.\nFile .zip la ban nen cua dung kien truc; khong dung ARM64 tren Mac Intel.\n`);names.add('DOWNLOAD-MACOS.txt');
 const sums=[...names].sort().map(name=>`${crypto.createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex')}  ${name}`);
 fs.writeFileSync(path.join(out,'SHA256SUMS-MAC-INTEL.txt'),sums.join('\n')+'\n');
 console.log('Verified Intel artifacts: '+out);
}else throw Error('Unknown mode');