type Sender=(method:string,params:any)=>Promise<{success:boolean;error?:string;result?:any}>;
export async function applyBrowserWindowBounds(send:Sender,targetId:string,desired:{x:number;y:number;width:number;height:number},wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))){
 try{
  if(![desired.x,desired.y,desired.width,desired.height].every(Number.isFinite)||desired.width<1||desired.height<1)throw Error('Kích thước cửa sổ không hợp lệ.');
  const request=async(method:string,params:any)=>{const r=await send(method,params);if(!r.success)throw Error(r.error||method+' thất bại');return r.result;};
  const info=await request('Browser.getWindowForTarget',{targetId});const windowId=info?.windowId;if(windowId===undefined)throw Error('Không tìm được cửa sổ trình duyệt.');
  if(info.bounds?.windowState && info.bounds.windowState!=='normal')await request('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}});
  const bounds={left:Math.round(desired.x),top:Math.round(desired.y),width:Math.round(desired.width),height:Math.round(desired.height)};
  await request('Browser.setWindowBounds',{windowId,bounds});await wait(150);
  const actual=(await request('Browser.getWindowBounds',{windowId}))?.bounds;
  if(!actual)throw Error('Không đọc được kích thước thực tế.');
  const matched=Object.entries(bounds).every(([key,value])=>Number.isFinite(actual[key])&&Math.abs(actual[key]-value)<=2);
  return {success:true,matched,bounds:actual,warning:matched?undefined:`Trình duyệt áp dụng ${actual.width}×${actual.height} tại (${actual.left}, ${actual.top}), khác yêu cầu ${bounds.width}×${bounds.height} tại (${bounds.left}, ${bounds.top}). Có thể core/OS giới hạn kích thước cửa sổ.`};
 }catch(error:any){return {success:false,error:error.message};}
}
