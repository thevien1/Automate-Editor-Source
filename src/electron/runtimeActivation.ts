import { SOFTWARE_CODE, SOFTWARE_API_BASE } from './softwareProduct';
import {app,ipcMain,safeStorage} from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
const Reader=require(path.join(__dirname,'../scripts/browser-license-reader.cjs'));
const reader=new Reader();
export function createRuntimeActivation(deps: { request:(endpoint:string,body:any)=>Promise<any>; load:(id:string)=>boolean; save:(id:string)=>void; hwid:()=>string; }) {
  return async (payload:string,input?:string,activate=false) => {
    const decoded=JSON.parse(Buffer.from(payload,'base64').toString('utf8'));
    const password=String(decoded.manifest?.app_password || decoded.manifest?.password || '').trim();
    if (!password) return {allowed:true};
    const softwareCode=String(decoded.manifest?.software_code || SOFTWARE_CODE);
    const softwareName=String(decoded.manifest?.app_name || decoded.info?.name || 'SV Browser');
    const hwid=deps.hwid();
    const id=crypto.createHash('sha256').update(payload+'|'+hwid).digest('hex');
    if (activate) {
      if (input?.trim()!==password) return {allowed:false,error:'Mật khẩu không chính xác.'};
      const res=await deps.request('verify',{password,softwareCode,hwid,consume:true,machineName:os.hostname(),softwareName,platform:process.platform==='darwin'?'macos':process.platform==='win32'?'windows':process.platform});
      if (res.httpStatus!==200 || res.valid!==true) return {allowed:false,error:res.message || 'Mật khẩu không còn chỗ kích hoạt cho máy này.'};
      deps.save(id);
    } else if (!deps.load(id)) return {allowed:false};
    const res=await deps.request('authorize',{password,softwareCode,hwid});
    return res.httpStatus===200 && res.allowed===true
      ? {allowed:true} : {allowed:false,error:res.message || 'Máy này chưa được cấp quyền chạy.'};
  };
}
const access=createRuntimeActivation({
  hwid:()=>reader.getHWID(),
  request:async(endpoint,body)=>{
    const response=await fetch(SOFTWARE_API_BASE+'/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
    const result:any=await response.json();
    return {...result,httpStatus:response.status};
  },
  load:id=>{
    try {return safeStorage.isEncryptionAvailable() && safeStorage.decryptString(fs.readFileSync(path.join(app.getPath('userData'),'runtime-activations',id+'.bin')))===id;}catch{return false;}
  },
  save:id=>{
    if (!safeStorage.isEncryptionAvailable()) throw Error('Không thể lưu kích hoạt an toàn trên máy này.');
    const dir=path.join(app.getPath('userData'),'runtime-activations');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,id+'.bin'),safeStorage.encryptString(id));
  },
});
export function registerRuntimeActivation(){
  ipcMain.handle('runtime:authorize',async(_,data:{packagePath:string;password?:string;activate?:boolean})=>{
    try{
      if(typeof data?.packagePath!=='string'||!data.packagePath.endsWith('.svblaunch'))return {allowed:false,error:'Gói không hợp lệ.'};
      const pkg=JSON.parse(fs.readFileSync(data.packagePath,'utf8'));
      if(pkg.header!=='SVB_LAUNCH_PACKAGE'||typeof pkg.payload!=='string')return {allowed:false,error:'Gói không hợp lệ.'};
      return await access(pkg.payload,data.password,data.activate===true);
    }catch{return {allowed:false,error:'Không thể xác nhận quyền chạy với máy chủ. Kiểm tra kết nối rồi thử lại.'};}
  });
}
