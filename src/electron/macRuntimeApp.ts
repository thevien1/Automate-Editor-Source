import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
const quote = (s:string) => "'" + s.replace(/'/g,"'\\''") + "'";
export function macRuntimeWrapper(binary: string): string {
  if (binary.includes('/') || binary.includes('\n')) throw Error('Executable macOS không hợp lệ.');
  return '#!/bin/sh\nset -eu\nMACOS="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"\nexec "$MACOS"/'+quote(binary)+' --runtime --package "$MACOS/../Resources/workflow.svblaunch" "$@"\n';
}
export function buildMacRuntime(sourceApp:string, outputDir:string, name:string, content:string) {
  if (process.platform!=='darwin') throw Error('Cần chạy Editor trên macOS để đóng gói .app.');
  if (!sourceApp.endsWith('.app') || !fs.existsSync(path.join(sourceApp,'Contents','Resources','app.asar'))) throw Error('Cần dùng Editor đã cài trong thư mục Applications.');
  const safeName=name.replace(/[\\/:*?"<>|]/g,'_').trim();
  if (!safeName || safeName==='.' || safeName==='..') throw Error('Tên ứng dụng không hợp lệ.');
  const stage=fs.mkdtempSync(path.join(os.tmpdir(),'svb-mac-build-'));
  try {
    const appPath=path.join(stage,safeName+'.app');
    execFileSync('/usr/bin/ditto',[sourceApp,appPath]);
    const plist=path.join(appPath,'Contents','Info.plist');
    const binary=execFileSync('/usr/libexec/PlistBuddy',['-c','Print :CFBundleExecutable',plist],{encoding:'utf8'}).trim();
    const script=path.join(appPath,'Contents','MacOS','SVBRuntimeLauncher');
    fs.writeFileSync(script,macRuntimeWrapper(binary),{mode:0o755});fs.chmodSync(script,0o755);
    fs.writeFileSync(path.join(appPath,'Contents','Resources','workflow.svblaunch'),content);
    execFileSync('/usr/libexec/PlistBuddy',['-c','Set :CFBundleExecutable SVBRuntimeLauncher',plist]);
    execFileSync('/usr/bin/plutil',['-replace','CFBundleDisplayName','-string',safeName,plist]);
    execFileSync('/usr/bin/plutil',['-replace','CFBundleName','-string',safeName,plist]);
    // Ad-hoc signing keeps the modified bundle internally consistent; public distribution needs Developer ID/notarization.
    execFileSync('/usr/bin/codesign',['--force','--deep','--sign','-',appPath],{stdio:'pipe'});
    fs.mkdirSync(outputDir,{recursive:true});
    const zip=path.join(outputDir,safeName+'-mac.zip');
    execFileSync('/usr/bin/ditto',['-c','-k','--sequesterRsrc','--keepParent',appPath,zip]);
    if (!fs.statSync(zip).size) throw Error('Bộ cài Mac rỗng.');
    return {success:true,packagePath:zip,launcherPath:zip,targetDir:outputDir,appName:name};
  } finally {require('original-fs').rmSync(stage,{recursive:true,force:true});}
}
