const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),ts=require('typescript'),{execFileSync}=require('child_process');
const ctx={exports:{},require:n=>n==='original-fs'?fs:require(n)};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/electron/singleFileRuntime.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,ctx);
test('one executable embeds runtime and extracts complete files; repeat launch reuses cache',{skip:process.platform!=='win32'},()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'svb-single-test-'));
 try{
 const source=path.join(dir,'source');fs.mkdirSync(path.join(source,'resources'),{recursive:true});
 fs.writeFileSync(path.join(source,'SV Browser Automate Editor.exe'),'fixture executable');fs.writeFileSync(path.join(source,'resources','app.asar'),'fixture archive');
 const zip=path.join(dir,'runtime.zip'),hash=ctx.exports.packRuntimeZip(source,zip);
 const loader=ctx.exports.runtimeLoaderCSharp(hash).replace('Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)','@"'+dir.replaceAll('"','""')+'"');
 const cs=path.join(dir,'runner.cs'),exe=path.join(dir,'runner.exe');
 fs.writeFileSync(cs,'using System;using System.IO;using System.Reflection;class Program {'+loader+'static void Main(){Console.Write(ExtractRuntime());}}');
 execFileSync('C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe',['/nologo','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/resource:'+zip+',EmbeddedRuntime.zip','/out:'+exe,cs],{windowsHide:true});
 const output=execFileSync(exe,[],{encoding:'utf8',windowsHide:true});
 assert.equal(fs.readFileSync(output,'utf8'),'fixture executable');assert.equal(fs.readFileSync(path.join(path.dirname(output),'resources','app.asar'),'utf8'),'fixture archive');
 assert.equal(execFileSync(exe,[],{encoding:'utf8',windowsHide:true}),output);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
